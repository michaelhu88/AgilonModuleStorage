import { InvoiceStatus, Prisma } from '@prisma/client';
import Decimal from 'decimal.js';
import { prisma } from '../lib/prisma';
import { NotFoundError, ValidationError, InvalidStatusTransitionError } from '../lib/errors';
import { generateSequenceNumber, toDecimal, getSystemAccountId } from '../lib/utils';
import { SEQUENCE_NAMES, INVOICE_STATUS, SYSTEM_ACCOUNTS } from '../lib/constants';
import { createTransaction } from './transactionService';
import { JournalEntryInput } from './validationService';

export interface InvoiceItemInput {
  description: string;
  quantity: number | string;
  unitPrice: number | string;
  accountId?: string;
}

export interface CreateInvoiceInput {
  date: Date | string;
  dueDate: Date | string;
  customerName: string;
  customerEmail?: string;
  customerAddress?: string;
  notes?: string;
  taxRate?: number | string;
  items: InvoiceItemInput[];
}

export interface UpdateInvoiceInput {
  date?: Date | string;
  dueDate?: Date | string;
  customerName?: string;
  customerEmail?: string;
  customerAddress?: string;
  notes?: string;
  taxRate?: number | string;
  items?: InvoiceItemInput[];
}

export interface InvoiceFilters {
  status?: InvoiceStatus;
  startDate?: Date;
  endDate?: Date;
  customerName?: string;
  search?: string;
}

export async function getInvoices(filters?: InvoiceFilters) {
  const where: Prisma.InvoiceWhereInput = {};

  if (filters?.status) {
    where.status = filters.status;
  }
  if (filters?.startDate) {
    where.date = { ...((where.date as object) || {}), gte: filters.startDate };
  }
  if (filters?.endDate) {
    where.date = { ...((where.date as object) || {}), lte: filters.endDate };
  }
  if (filters?.customerName) {
    where.customerName = { contains: filters.customerName, mode: 'insensitive' };
  }
  if (filters?.search) {
    where.OR = [
      { customerName: { contains: filters.search, mode: 'insensitive' } },
      { number: { contains: filters.search, mode: 'insensitive' } },
    ];
  }

  return prisma.invoice.findMany({
    where,
    orderBy: { date: 'desc' },
    include: {
      items: true,
      payments: { orderBy: { date: 'desc' } },
    },
  });
}

export async function getInvoiceById(id: string) {
  const invoice = await prisma.invoice.findUnique({
    where: { id },
    include: {
      items: true,
      payments: { orderBy: { date: 'desc' } },
    },
  });

  if (!invoice) {
    throw new NotFoundError('Invoice', id);
  }

  return invoice;
}

export async function createInvoice(data: CreateInvoiceInput) {
  if (!data.items || data.items.length === 0) {
    throw new ValidationError('Invoice must have at least one item');
  }

  const number = await generateSequenceNumber(SEQUENCE_NAMES.INVOICE);
  const date = typeof data.date === 'string' ? new Date(data.date) : data.date;
  const dueDate = typeof data.dueDate === 'string' ? new Date(data.dueDate) : data.dueDate;

  if (dueDate < date) {
    throw new ValidationError('Due date cannot be before invoice date');
  }

  // Calculate totals
  const taxRate = toDecimal(data.taxRate || 0);
  let subtotal = new Decimal(0);

  const items = data.items.map((item) => {
    const quantity = toDecimal(item.quantity);
    const unitPrice = toDecimal(item.unitPrice);
    const amount = quantity.mul(unitPrice);
    subtotal = subtotal.plus(amount);

    return {
      description: item.description,
      quantity: quantity.toNumber(),
      unitPrice: unitPrice.toNumber(),
      amount: amount.toNumber(),
      accountId: item.accountId,
    };
  });

  const taxAmount = subtotal.mul(taxRate).div(100);
  const total = subtotal.plus(taxAmount);

  const invoice = await prisma.invoice.create({
    data: {
      number,
      date,
      dueDate,
      customerName: data.customerName,
      customerEmail: data.customerEmail,
      customerAddress: data.customerAddress,
      notes: data.notes,
      subtotal: subtotal.toNumber(),
      taxRate: taxRate.toNumber(),
      taxAmount: taxAmount.toNumber(),
      total: total.toNumber(),
      balanceDue: total.toNumber(),
      status: INVOICE_STATUS.DRAFT,
      items: {
        create: items,
      },
    },
    include: {
      items: true,
      payments: true,
    },
  });

  return invoice;
}

export async function updateInvoice(id: string, data: UpdateInvoiceInput) {
  const invoice = await prisma.invoice.findUnique({
    where: { id },
  });

  if (!invoice) {
    throw new NotFoundError('Invoice', id);
  }

  if (invoice.status !== INVOICE_STATUS.DRAFT) {
    throw new ValidationError('Can only update draft invoices');
  }

  return prisma.$transaction(async (tx) => {
    const updateData: Prisma.InvoiceUpdateInput = {};

    if (data.date) {
      updateData.date = typeof data.date === 'string' ? new Date(data.date) : data.date;
    }
    if (data.dueDate) {
      updateData.dueDate = typeof data.dueDate === 'string' ? new Date(data.dueDate) : data.dueDate;
    }
    if (data.customerName !== undefined) {
      updateData.customerName = data.customerName;
    }
    if (data.customerEmail !== undefined) {
      updateData.customerEmail = data.customerEmail;
    }
    if (data.customerAddress !== undefined) {
      updateData.customerAddress = data.customerAddress;
    }
    if (data.notes !== undefined) {
      updateData.notes = data.notes;
    }

    // If items are being updated, recalculate totals
    if (data.items) {
      const taxRate = toDecimal(data.taxRate ?? invoice.taxRate);
      let subtotal = new Decimal(0);

      const items = data.items.map((item) => {
        const quantity = toDecimal(item.quantity);
        const unitPrice = toDecimal(item.unitPrice);
        const amount = quantity.mul(unitPrice);
        subtotal = subtotal.plus(amount);

        return {
          description: item.description,
          quantity: quantity.toNumber(),
          unitPrice: unitPrice.toNumber(),
          amount: amount.toNumber(),
          accountId: item.accountId,
        };
      });

      const taxAmount = subtotal.mul(taxRate).div(100);
      const total = subtotal.plus(taxAmount);

      updateData.subtotal = subtotal.toNumber();
      updateData.taxRate = taxRate.toNumber();
      updateData.taxAmount = taxAmount.toNumber();
      updateData.total = total.toNumber();
      updateData.balanceDue = total.toNumber();

      // Delete existing items and create new ones
      await tx.invoiceItem.deleteMany({
        where: { invoiceId: id },
      });

      await tx.invoiceItem.createMany({
        data: items.map((item) => ({
          invoiceId: id,
          ...item,
        })),
      });
    } else if (data.taxRate !== undefined) {
      // Just updating tax rate
      const taxRate = toDecimal(data.taxRate);
      const subtotal = toDecimal(invoice.subtotal);
      const taxAmount = subtotal.mul(taxRate).div(100);
      const total = subtotal.plus(taxAmount);

      updateData.taxRate = taxRate.toNumber();
      updateData.taxAmount = taxAmount.toNumber();
      updateData.total = total.toNumber();
      updateData.balanceDue = total.toNumber();
    }

    await tx.invoice.update({
      where: { id },
      data: updateData,
    });

    return tx.invoice.findUnique({
      where: { id },
      include: {
        items: true,
        payments: true,
      },
    });
  });
}

export async function sendInvoice(id: string) {
  const invoice = await prisma.invoice.findUnique({
    where: { id },
    include: { items: true },
  });

  if (!invoice) {
    throw new NotFoundError('Invoice', id);
  }

  if (invoice.status !== INVOICE_STATUS.DRAFT) {
    throw new InvalidStatusTransitionError(
      invoice.status,
      INVOICE_STATUS.SENT,
      [INVOICE_STATUS.DRAFT]
    );
  }

  // Create accounting transaction
  const arAccountId = await getSystemAccountId(SYSTEM_ACCOUNTS.ACCOUNTS_RECEIVABLE);
  const salesAccountId = await getSystemAccountId(SYSTEM_ACCOUNTS.SALES_REVENUE);

  const entries: JournalEntryInput[] = [
    {
      accountId: arAccountId,
      description: `Invoice ${invoice.number} - ${invoice.customerName}`,
      debit: invoice.total,
      credit: 0,
    },
    {
      accountId: salesAccountId,
      description: `Sales - Invoice ${invoice.number}`,
      debit: 0,
      credit: invoice.subtotal,
    },
  ];

  // Add tax entry if applicable
  if (toDecimal(invoice.taxAmount).greaterThan(0)) {
    const taxAccountId = await getSystemAccountId(SYSTEM_ACCOUNTS.TAX_PAYABLE);
    entries.push({
      accountId: taxAccountId,
      description: `Tax - Invoice ${invoice.number}`,
      debit: 0,
      credit: invoice.taxAmount,
    });
  }

  const transaction = await createTransaction({
    date: invoice.date,
    description: `Invoice ${invoice.number} - ${invoice.customerName}`,
    sourceType: 'INVOICE',
    sourceId: id,
    entries,
    autoPost: true,
  });

  // Determine status based on due date
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const status = invoice.dueDate < today ? INVOICE_STATUS.OVERDUE : INVOICE_STATUS.SENT;

  return prisma.invoice.update({
    where: { id },
    data: {
      status,
      transactionId: transaction.id,
    },
    include: {
      items: true,
      payments: true,
    },
  });
}

export async function updateInvoiceStatus(id: string) {
  const invoice = await prisma.invoice.findUnique({
    where: { id },
    include: { payments: true },
  });

  if (!invoice) {
    throw new NotFoundError('Invoice', id);
  }

  if (invoice.status === INVOICE_STATUS.CANCELLED || invoice.status === INVOICE_STATUS.DRAFT) {
    return invoice;
  }

  const balanceDue = toDecimal(invoice.balanceDue);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  let newStatus: InvoiceStatus;

  if (balanceDue.isZero()) {
    newStatus = INVOICE_STATUS.PAID;
  } else if (invoice.payments.length > 0) {
    newStatus = INVOICE_STATUS.PARTIAL;
  } else if (invoice.dueDate < today) {
    newStatus = INVOICE_STATUS.OVERDUE;
  } else {
    newStatus = INVOICE_STATUS.SENT;
  }

  if (newStatus !== invoice.status) {
    return prisma.invoice.update({
      where: { id },
      data: { status: newStatus },
      include: {
        items: true,
        payments: true,
      },
    });
  }

  return invoice;
}

export async function cancelInvoice(id: string) {
  const invoice = await prisma.invoice.findUnique({
    where: { id },
    include: { payments: true },
  });

  if (!invoice) {
    throw new NotFoundError('Invoice', id);
  }

  if (invoice.payments.length > 0) {
    throw new ValidationError('Cannot cancel invoice with existing payments');
  }

  if (invoice.status === INVOICE_STATUS.CANCELLED) {
    throw new ValidationError('Invoice is already cancelled');
  }

  // If invoice was sent (has transaction), void the transaction
  if (invoice.transactionId) {
    const { voidTransaction } = await import('./transactionService');
    await voidTransaction(invoice.transactionId);
  }

  return prisma.invoice.update({
    where: { id },
    data: { status: INVOICE_STATUS.CANCELLED },
    include: {
      items: true,
      payments: true,
    },
  });
}

export async function deleteInvoice(id: string) {
  const invoice = await prisma.invoice.findUnique({
    where: { id },
    include: { payments: true },
  });

  if (!invoice) {
    throw new NotFoundError('Invoice', id);
  }

  if (invoice.status !== INVOICE_STATUS.DRAFT) {
    throw new ValidationError('Can only delete draft invoices');
  }

  return prisma.invoice.delete({
    where: { id },
  });
}
