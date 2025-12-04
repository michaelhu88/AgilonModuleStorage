import { AccountType, Prisma } from '@prisma/client';
import Decimal from 'decimal.js';
import { prisma } from '../lib/prisma';
import { NotFoundError, ValidationError, ConflictError } from '../lib/errors';
import { toDecimal } from '../lib/utils';

export interface CreateAccountInput {
  code: string;
  name: string;
  type: AccountType;
  description?: string;
  parentId?: string;
  normalBalance?: string;
}

export interface UpdateAccountInput {
  name?: string;
  description?: string;
  parentId?: string | null;
  isActive?: boolean;
}

export interface AccountFilters {
  type?: AccountType;
  isActive?: boolean;
  search?: string;
  parentId?: string | null;
}

export interface AccountWithBalance {
  id: string;
  code: string;
  name: string;
  type: AccountType;
  description: string | null;
  parentId: string | null;
  isActive: boolean;
  isSystem: boolean;
  normalBalance: string;
  balance: number;
}

export async function getAccounts(filters?: AccountFilters) {
  const where: Prisma.AccountWhereInput = {};

  if (filters?.type) {
    where.type = filters.type;
  }
  if (filters?.isActive !== undefined) {
    where.isActive = filters.isActive;
  }
  if (filters?.parentId !== undefined) {
    where.parentId = filters.parentId;
  }
  if (filters?.search) {
    where.OR = [
      { name: { contains: filters.search, mode: 'insensitive' } },
      { code: { contains: filters.search, mode: 'insensitive' } },
    ];
  }

  return prisma.account.findMany({
    where,
    orderBy: [{ type: 'asc' }, { code: 'asc' }],
    include: {
      parent: { select: { id: true, name: true, code: true } },
      children: { select: { id: true, name: true, code: true } },
    },
  });
}

export async function getAccountById(id: string) {
  const account = await prisma.account.findUnique({
    where: { id },
    include: {
      parent: { select: { id: true, name: true, code: true } },
      children: { select: { id: true, name: true, code: true } },
    },
  });

  if (!account) {
    throw new NotFoundError('Account', id);
  }

  return account;
}

export async function getAccountByCode(code: string) {
  const account = await prisma.account.findUnique({
    where: { code },
  });

  if (!account) {
    throw new NotFoundError('Account', code);
  }

  return account;
}

export async function createAccount(data: CreateAccountInput) {
  // Check if code already exists
  const existing = await prisma.account.findUnique({
    where: { code: data.code },
  });

  if (existing) {
    throw new ConflictError(`Account with code ${data.code} already exists`);
  }

  // Validate parent if provided
  if (data.parentId) {
    const parent = await prisma.account.findUnique({
      where: { id: data.parentId },
    });

    if (!parent) {
      throw new NotFoundError('Parent Account', data.parentId);
    }

    if (parent.type !== data.type) {
      throw new ValidationError('Child account must have the same type as parent account');
    }
  }

  // Determine normal balance based on account type
  const normalBalance = data.normalBalance || getNormalBalanceForType(data.type);

  return prisma.account.create({
    data: {
      code: data.code,
      name: data.name,
      type: data.type,
      description: data.description,
      parentId: data.parentId,
      normalBalance,
    },
  });
}

export async function updateAccount(id: string, data: UpdateAccountInput) {
  const account = await prisma.account.findUnique({
    where: { id },
  });

  if (!account) {
    throw new NotFoundError('Account', id);
  }

  // Prevent deactivating system accounts
  if (account.isSystem && data.isActive === false) {
    throw new ValidationError('Cannot deactivate system accounts');
  }

  // Validate parent if provided
  if (data.parentId) {
    const parent = await prisma.account.findUnique({
      where: { id: data.parentId },
    });

    if (!parent) {
      throw new NotFoundError('Parent Account', data.parentId);
    }

    if (parent.type !== account.type) {
      throw new ValidationError('Child account must have the same type as parent account');
    }

    // Prevent circular reference
    if (data.parentId === id) {
      throw new ValidationError('Account cannot be its own parent');
    }
  }

  return prisma.account.update({
    where: { id },
    data,
  });
}

export async function deleteAccount(id: string) {
  const account = await prisma.account.findUnique({
    where: { id },
    include: {
      journalEntries: { select: { id: true }, take: 1 },
      children: { select: { id: true }, take: 1 },
    },
  });

  if (!account) {
    throw new NotFoundError('Account', id);
  }

  if (account.isSystem) {
    throw new ValidationError('Cannot delete system accounts');
  }

  if (account.journalEntries.length > 0) {
    throw new ConflictError('Cannot delete account with existing journal entries');
  }

  if (account.children.length > 0) {
    throw new ConflictError('Cannot delete account with child accounts');
  }

  return prisma.account.delete({
    where: { id },
  });
}

export async function getAccountBalance(
  accountId: string,
  startDate?: Date,
  endDate?: Date
): Promise<number> {
  const account = await prisma.account.findUnique({
    where: { id: accountId },
  });

  if (!account) {
    throw new NotFoundError('Account', accountId);
  }

  const dateFilter: Prisma.JournalEntryWhereInput = {};

  if (startDate || endDate) {
    dateFilter.transaction = {
      status: 'POSTED',
      ...(startDate && { date: { gte: startDate } }),
      ...(endDate && { date: { lte: endDate } }),
    };
  } else {
    dateFilter.transaction = { status: 'POSTED' };
  }

  const entries = await prisma.journalEntry.findMany({
    where: {
      accountId,
      ...dateFilter,
    },
    select: {
      debit: true,
      credit: true,
    },
  });

  let balance = new Decimal(0);

  for (const entry of entries) {
    const debit = toDecimal(entry.debit);
    const credit = toDecimal(entry.credit);

    if (account.normalBalance === 'DEBIT') {
      balance = balance.plus(debit).minus(credit);
    } else {
      balance = balance.plus(credit).minus(debit);
    }
  }

  return balance.toNumber();
}

export async function getAccountsWithBalances(
  filters?: AccountFilters,
  asOfDate?: Date
): Promise<AccountWithBalance[]> {
  const accounts = await getAccounts(filters);

  const accountsWithBalances: AccountWithBalance[] = [];

  for (const account of accounts) {
    const balance = await getAccountBalance(
      account.id,
      undefined,
      asOfDate || new Date()
    );

    accountsWithBalances.push({
      id: account.id,
      code: account.code,
      name: account.name,
      type: account.type,
      description: account.description,
      parentId: account.parentId,
      isActive: account.isActive,
      isSystem: account.isSystem,
      normalBalance: account.normalBalance,
      balance,
    });
  }

  return accountsWithBalances;
}

export async function getAccountsByType(type: AccountType) {
  return prisma.account.findMany({
    where: { type, isActive: true },
    orderBy: { code: 'asc' },
  });
}

function getNormalBalanceForType(type: AccountType): string {
  switch (type) {
    case 'ASSET':
    case 'EXPENSE':
      return 'DEBIT';
    case 'LIABILITY':
    case 'EQUITY':
    case 'INCOME':
      return 'CREDIT';
    default:
      return 'DEBIT';
  }
}
