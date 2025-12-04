import { TransactionStatus, Prisma } from '@prisma/client';
import Decimal from 'decimal.js';
import { prisma } from '../lib/prisma';
import { NotFoundError, ValidationError, InvalidStatusTransitionError } from '../lib/errors';
import { generateSequenceNumber, toDecimal } from '../lib/utils';
import { SEQUENCE_NAMES, TRANSACTION_STATUS } from '../lib/constants';
import { assertDoubleEntry, JournalEntryInput } from './validationService';

export interface CreateTransactionInput {
  date: Date | string;
  description: string;
  reference?: string;
  sourceType?: string;
  sourceId?: string;
  entries: JournalEntryInput[];
  autoPost?: boolean;
}

export interface UpdateTransactionInput {
  date?: Date | string;
  description?: string;
  reference?: string;
  entries?: JournalEntryInput[];
}

export interface TransactionFilters {
  status?: TransactionStatus;
  startDate?: Date;
  endDate?: Date;
  search?: string;
  accountId?: string;
}

export async function getTransactions(filters?: TransactionFilters) {
  const where: Prisma.TransactionWhereInput = {};

  if (filters?.status) {
    where.status = filters.status;
  }
  if (filters?.startDate) {
    where.date = { ...((where.date as object) || {}), gte: filters.startDate };
  }
  if (filters?.endDate) {
    where.date = { ...((where.date as object) || {}), lte: filters.endDate };
  }
  if (filters?.search) {
    where.OR = [
      { description: { contains: filters.search, mode: 'insensitive' } },
      { reference: { contains: filters.search, mode: 'insensitive' } },
      { number: { contains: filters.search, mode: 'insensitive' } },
    ];
  }
  if (filters?.accountId) {
    where.journalEntries = {
      some: { accountId: filters.accountId },
    };
  }

  return prisma.transaction.findMany({
    where,
    orderBy: { date: 'desc' },
    include: {
      journalEntries: {
        include: {
          account: { select: { id: true, code: true, name: true, type: true } },
        },
        orderBy: { createdAt: 'asc' },
      },
    },
  });
}

export async function getTransactionById(id: string) {
  const transaction = await prisma.transaction.findUnique({
    where: { id },
    include: {
      journalEntries: {
        include: {
          account: { select: { id: true, code: true, name: true, type: true } },
        },
        orderBy: { createdAt: 'asc' },
      },
    },
  });

  if (!transaction) {
    throw new NotFoundError('Transaction', id);
  }

  return transaction;
}

export async function createTransaction(data: CreateTransactionInput) {
  // Validate double-entry
  assertDoubleEntry(data.entries);

  // Validate all accounts exist
  const accountIds = data.entries.map((e) => e.accountId);
  const accounts = await prisma.account.findMany({
    where: { id: { in: accountIds } },
    select: { id: true },
  });

  if (accounts.length !== accountIds.length) {
    throw new ValidationError('One or more accounts do not exist');
  }

  const number = await generateSequenceNumber(SEQUENCE_NAMES.TRANSACTION);
  const date = typeof data.date === 'string' ? new Date(data.date) : data.date;

  const transaction = await prisma.transaction.create({
    data: {
      number,
      date,
      description: data.description,
      reference: data.reference,
      sourceType: data.sourceType,
      sourceId: data.sourceId,
      status: data.autoPost ? TRANSACTION_STATUS.POSTED : TRANSACTION_STATUS.DRAFT,
      journalEntries: {
        create: data.entries.map((entry) => ({
          accountId: entry.accountId,
          description: entry.description,
          debit: toDecimal(entry.debit || 0).toNumber(),
          credit: toDecimal(entry.credit || 0).toNumber(),
        })),
      },
    },
    include: {
      journalEntries: {
        include: {
          account: { select: { id: true, code: true, name: true, type: true } },
        },
      },
    },
  });

  return transaction;
}

export async function updateTransaction(id: string, data: UpdateTransactionInput) {
  const transaction = await prisma.transaction.findUnique({
    where: { id },
  });

  if (!transaction) {
    throw new NotFoundError('Transaction', id);
  }

  if (transaction.status !== TRANSACTION_STATUS.DRAFT) {
    throw new ValidationError('Can only update draft transactions');
  }

  // If entries are being updated, validate them
  if (data.entries) {
    assertDoubleEntry(data.entries);

    // Validate all accounts exist
    const accountIds = data.entries.map((e) => e.accountId);
    const accounts = await prisma.account.findMany({
      where: { id: { in: accountIds } },
      select: { id: true },
    });

    if (accounts.length !== accountIds.length) {
      throw new ValidationError('One or more accounts do not exist');
    }
  }

  return prisma.$transaction(async (tx) => {
    // Update transaction fields
    const updateData: Prisma.TransactionUpdateInput = {};
    if (data.date) {
      updateData.date = typeof data.date === 'string' ? new Date(data.date) : data.date;
    }
    if (data.description !== undefined) {
      updateData.description = data.description;
    }
    if (data.reference !== undefined) {
      updateData.reference = data.reference;
    }

    await tx.transaction.update({
      where: { id },
      data: updateData,
    });

    // If entries are being updated, delete existing and create new
    if (data.entries) {
      await tx.journalEntry.deleteMany({
        where: { transactionId: id },
      });

      await tx.journalEntry.createMany({
        data: data.entries.map((entry) => ({
          transactionId: id,
          accountId: entry.accountId,
          description: entry.description,
          debit: toDecimal(entry.debit || 0).toNumber(),
          credit: toDecimal(entry.credit || 0).toNumber(),
        })),
      });
    }

    return tx.transaction.findUnique({
      where: { id },
      include: {
        journalEntries: {
          include: {
            account: { select: { id: true, code: true, name: true, type: true } },
          },
        },
      },
    });
  });
}

export async function postTransaction(id: string) {
  const transaction = await prisma.transaction.findUnique({
    where: { id },
    include: { journalEntries: true },
  });

  if (!transaction) {
    throw new NotFoundError('Transaction', id);
  }

  if (transaction.status !== TRANSACTION_STATUS.DRAFT) {
    throw new InvalidStatusTransitionError(
      transaction.status,
      TRANSACTION_STATUS.POSTED,
      [TRANSACTION_STATUS.DRAFT]
    );
  }

  // Re-validate entries before posting
  const entries: JournalEntryInput[] = transaction.journalEntries.map((je) => ({
    accountId: je.accountId,
    debit: je.debit,
    credit: je.credit,
  }));
  assertDoubleEntry(entries);

  return prisma.transaction.update({
    where: { id },
    data: { status: TRANSACTION_STATUS.POSTED },
    include: {
      journalEntries: {
        include: {
          account: { select: { id: true, code: true, name: true, type: true } },
        },
      },
    },
  });
}

export async function voidTransaction(id: string) {
  const transaction = await prisma.transaction.findUnique({
    where: { id },
    include: { journalEntries: true },
  });

  if (!transaction) {
    throw new NotFoundError('Transaction', id);
  }

  if (transaction.status === TRANSACTION_STATUS.VOIDED) {
    throw new ValidationError('Transaction is already voided');
  }

  if (transaction.status === TRANSACTION_STATUS.DRAFT) {
    // Just delete draft transactions
    await prisma.transaction.delete({
      where: { id },
    });
    return { deleted: true };
  }

  // For posted transactions, create a reversing entry
  const reversingNumber = await generateSequenceNumber(SEQUENCE_NAMES.TRANSACTION);

  return prisma.$transaction(async (tx) => {
    // Mark original as voided
    await tx.transaction.update({
      where: { id },
      data: { status: TRANSACTION_STATUS.VOIDED },
    });

    // Create reversing transaction
    const reversingTransaction = await tx.transaction.create({
      data: {
        number: reversingNumber,
        date: new Date(),
        description: `Reversal of ${transaction.number}: ${transaction.description}`,
        reference: transaction.number,
        sourceType: 'REVERSAL',
        sourceId: id,
        status: TRANSACTION_STATUS.POSTED,
        journalEntries: {
          create: transaction.journalEntries.map((entry) => ({
            accountId: entry.accountId,
            description: `Reversal: ${entry.description || ''}`,
            // Swap debits and credits
            debit: entry.credit,
            credit: entry.debit,
          })),
        },
      },
      include: {
        journalEntries: {
          include: {
            account: { select: { id: true, code: true, name: true, type: true } },
          },
        },
      },
    });

    return {
      voidedTransaction: await tx.transaction.findUnique({
        where: { id },
        include: { journalEntries: true },
      }),
      reversingTransaction,
    };
  });
}

export async function deleteTransaction(id: string) {
  const transaction = await prisma.transaction.findUnique({
    where: { id },
  });

  if (!transaction) {
    throw new NotFoundError('Transaction', id);
  }

  if (transaction.status !== TRANSACTION_STATUS.DRAFT) {
    throw new ValidationError('Can only delete draft transactions');
  }

  // Check if it's a source for other documents
  if (transaction.sourceType && transaction.sourceId) {
    throw new ValidationError('Cannot delete auto-generated transactions');
  }

  return prisma.transaction.delete({
    where: { id },
  });
}
