import { PaymentMethod, Prisma } from '@prisma/client';
import Decimal from 'decimal.js';
import { prisma } from '../lib/prisma';
import { NotFoundError, ValidationError } from '../lib/errors';
import { generateSequenceNumber, toDecimal, getSystemAccountId } from '../lib/utils';
import { SEQUENCE_NAMES, INVOICE_STATUS, SYSTEM_ACCOUNTS } from '../lib/constants';
import { createTransaction } from './transactionService';
import { updateInvoiceStatus } from './invoiceService';
import { JournalEntryInput } from './validationService';

export interface CreatePaymentInput {
  invoiceId: string;
  date: Date | string;
  amount: number | string;
  method?: PaymentMethod;
  reference?: string;
  notes?: string;
}

export interface PaymentFilters {
  invoiceId?: string;
  startDate?: Date;
  endDate?: Date;
  method?: PaymentMethod;
}

export async function getPayments(filters?: PaymentFilters) {
  const where: Prisma.PaymentWhereInput = {};

  if (filters?.invoiceId) {
    where.invoiceId = filters.invoiceId;
  }
  if (filters?.startDate) {
    where.date = { ...((where.date as object) || {}), gte: filters.startDate };
  }
  if (filters?.endDate) {
    where.date = { ...((where.date as object) || {}), lte: filters.endDate };
  }
  if (filters?.method) {
    where.method = filters.method;
  }

  return prisma.payment.findMany({
    where,
    orderBy: { date: 'desc' },
    include: {
      invoice: {
        select: { id: true, number: true, customerName: true, total: true },
      },
    },
  });
}

export async function getPaymentById(id: string) {
  const payment = await prisma.payment.findUnique({
    where: { id },
    include: {
      invoice: {
        select: { id: true, number: true, customerName: true, total: true, balanceDue: true },
      },
    },
  });

  if (!payment) {
    throw new NotFoundError('Payment', id);
  }

  return payment;
}

export async function getPaymentsByInvoice(invoiceId: string) {
  const invoice = await prisma.invoice.findUnique({
    where: { id: invoiceId },
  });

  if (!invoice) {
    throw new NotFoundError('Invoice', invoiceId);
  }

  return prisma.payment.findMany({
    where: { invoiceId },
    orderBy: { date: 'desc' },
  });
}

export async function createPayment(data: CreatePaymentInput) {
  const invoice = await prisma.invoice.findUnique({
    where: { id: data.invoiceId },
  });

  if (!invoice) {
    throw new NotFoundError('Invoice', data.invoiceId);
  }

  // Cannot pay draft or cancelled invoices
  if (invoice.status === INVOICE_STATUS.DRAFT) {
    throw new ValidationError('Cannot record payment for draft invoice. Send the invoice first.');
  }
  if (invoice.status === INVOICE_STATUS.CANCELLED) {
    throw new ValidationError('Cannot record payment for cancelled invoice');
  }

  const amount = toDecimal(data.amount);
  const balanceDue = toDecimal(invoice.balanceDue);

  if (amount.lessThanOrEqualTo(0)) {
    throw new ValidationError('Payment amount must be greater than zero');
  }

  if (amount.greaterThan(balanceDue)) {
    throw new ValidationError(
      `Payment amount (${amount.toFixed(2)}) cannot exceed balance due (${balanceDue.toFixed(2)})`
    );
  }

  const number = await generateSequenceNumber(SEQUENCE_NAMES.PAYMENT);
  const date = typeof data.date === 'string' ? new Date(data.date) : data.date;

  // Determine which cash account to use based on payment method
  const cashAccountCode = data.method === 'BANK_TRANSFER' || data.method === 'CHECK'
    ? SYSTEM_ACCOUNTS.BANK_ACCOUNT
    : SYSTEM_ACCOUNTS.CASH;

  const cashAccountId = await getSystemAccountId(cashAccountCode);
  const arAccountId = await getSystemAccountId(SYSTEM_ACCOUNTS.ACCOUNTS_RECEIVABLE);

  // Create journal entries
  const entries: JournalEntryInput[] = [
    {
      accountId: cashAccountId,
      description: `Payment received - ${invoice.customerName}`,
      debit: amount.toNumber(),
      credit: 0,
    },
    {
      accountId: arAccountId,
      description: `Payment for Invoice ${invoice.number}`,
      debit: 0,
      credit: amount.toNumber(),
    },
  ];

  const transaction = await createTransaction({
    date,
    description: `Payment for Invoice ${invoice.number} - ${invoice.customerName}`,
    sourceType: 'PAYMENT',
    sourceId: data.invoiceId, // Will be updated after payment creation
    entries,
    autoPost: true,
  });

  // Create payment record
  const payment = await prisma.payment.create({
    data: {
      number,
      date,
      amount: amount.toNumber(),
      method: data.method || 'BANK_TRANSFER',
      reference: data.reference,
      notes: data.notes,
      invoiceId: data.invoiceId,
      transactionId: transaction.id,
    },
    include: {
      invoice: {
        select: { id: true, number: true, customerName: true, total: true },
      },
    },
  });

  // Update transaction sourceId to payment id
  await prisma.transaction.update({
    where: { id: transaction.id },
    data: { sourceId: payment.id },
  });

  // Update invoice balance due
  const newBalanceDue = balanceDue.minus(amount);
  await prisma.invoice.update({
    where: { id: data.invoiceId },
    data: { balanceDue: newBalanceDue.toNumber() },
  });

  // Update invoice status
  await updateInvoiceStatus(data.invoiceId);

  return payment;
}

export async function getPaymentSummary(startDate?: Date, endDate?: Date) {
  const where: Prisma.PaymentWhereInput = {};

  if (startDate) {
    where.date = { ...((where.date as object) || {}), gte: startDate };
  }
  if (endDate) {
    where.date = { ...((where.date as object) || {}), lte: endDate };
  }

  const payments = await prisma.payment.findMany({
    where,
    select: { amount: true, method: true },
  });

  const totalAmount = payments.reduce(
    (sum, p) => sum.plus(toDecimal(p.amount)),
    new Decimal(0)
  );

  const byMethod: Record<string, number> = {};
  for (const payment of payments) {
    byMethod[payment.method] = (byMethod[payment.method] || 0) + toDecimal(payment.amount).toNumber();
  }

  return {
    totalPayments: payments.length,
    totalAmount: totalAmount.toNumber(),
    byMethod,
  };
}
