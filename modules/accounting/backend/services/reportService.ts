import { AccountType } from '@prisma/client';
import Decimal from 'decimal.js';
import { prisma } from '../lib/prisma';
import { toDecimal } from '../lib/utils';
import { validateDateRange } from './validationService';

export interface AccountBalance {
  id: string;
  code: string;
  name: string;
  type: AccountType;
  balance: number;
}

export interface ProfitLossReport {
  period: {
    startDate: Date;
    endDate: Date;
  };
  income: {
    accounts: AccountBalance[];
    total: number;
  };
  expenses: {
    accounts: AccountBalance[];
    total: number;
  };
  netIncome: number;
}

export interface BalanceSheetReport {
  asOfDate: Date;
  assets: {
    accounts: AccountBalance[];
    total: number;
  };
  liabilities: {
    accounts: AccountBalance[];
    total: number;
  };
  equity: {
    accounts: AccountBalance[];
    retainedEarnings: number;
    total: number;
  };
  totalLiabilitiesAndEquity: number;
  isBalanced: boolean;
}

export interface TrialBalance {
  asOfDate: Date;
  accounts: {
    id: string;
    code: string;
    name: string;
    type: AccountType;
    debit: number;
    credit: number;
  }[];
  totalDebit: number;
  totalCredit: number;
  isBalanced: boolean;
}

async function getAccountBalanceForPeriod(
  accountId: string,
  normalBalance: string,
  startDate?: Date,
  endDate?: Date
): Promise<number> {
  const entries = await prisma.journalEntry.findMany({
    where: {
      accountId,
      transaction: {
        status: 'POSTED',
        ...(startDate && { date: { gte: startDate } }),
        ...(endDate && { date: { lte: endDate } }),
      },
    },
    select: { debit: true, credit: true },
  });

  let balance = new Decimal(0);
  for (const entry of entries) {
    const debit = toDecimal(entry.debit);
    const credit = toDecimal(entry.credit);

    if (normalBalance === 'DEBIT') {
      balance = balance.plus(debit).minus(credit);
    } else {
      balance = balance.plus(credit).minus(debit);
    }
  }

  return balance.toNumber();
}

async function getAccountBalancesForType(
  type: AccountType,
  startDate?: Date,
  endDate?: Date
): Promise<AccountBalance[]> {
  const accounts = await prisma.account.findMany({
    where: { type, isActive: true },
    orderBy: { code: 'asc' },
  });

  const balances: AccountBalance[] = [];

  for (const account of accounts) {
    const balance = await getAccountBalanceForPeriod(
      account.id,
      account.normalBalance,
      startDate,
      endDate
    );

    // Only include accounts with non-zero balances
    if (balance !== 0) {
      balances.push({
        id: account.id,
        code: account.code,
        name: account.name,
        type: account.type,
        balance,
      });
    }
  }

  return balances;
}

export async function getProfitAndLoss(
  startDate: Date,
  endDate: Date
): Promise<ProfitLossReport> {
  validateDateRange(startDate, endDate);

  // Get income accounts
  const incomeAccounts = await getAccountBalancesForType('INCOME', startDate, endDate);
  const totalIncome = incomeAccounts.reduce((sum, acc) => sum + acc.balance, 0);

  // Get expense accounts
  const expenseAccounts = await getAccountBalancesForType('EXPENSE', startDate, endDate);
  const totalExpenses = expenseAccounts.reduce((sum, acc) => sum + acc.balance, 0);

  const netIncome = totalIncome - totalExpenses;

  return {
    period: { startDate, endDate },
    income: {
      accounts: incomeAccounts,
      total: totalIncome,
    },
    expenses: {
      accounts: expenseAccounts,
      total: totalExpenses,
    },
    netIncome,
  };
}

export async function getBalanceSheet(asOfDate: Date): Promise<BalanceSheetReport> {
  // For balance sheet, we need cumulative balances from the beginning of time
  const startDate = new Date('1970-01-01');

  // Get asset accounts
  const assetAccounts = await getAccountBalancesForType('ASSET', startDate, asOfDate);
  const totalAssets = assetAccounts.reduce((sum, acc) => sum + acc.balance, 0);

  // Get liability accounts
  const liabilityAccounts = await getAccountBalancesForType('LIABILITY', startDate, asOfDate);
  const totalLiabilities = liabilityAccounts.reduce((sum, acc) => sum + acc.balance, 0);

  // Get equity accounts (excluding retained earnings calculation)
  const equityAccounts = await getAccountBalancesForType('EQUITY', startDate, asOfDate);
  const equityTotal = equityAccounts.reduce((sum, acc) => sum + acc.balance, 0);

  // Calculate retained earnings (cumulative net income)
  // This is the sum of all income - expenses through the as-of date
  const pnl = await getProfitAndLoss(startDate, asOfDate);
  const retainedEarnings = pnl.netIncome;

  const totalEquity = equityTotal + retainedEarnings;
  const totalLiabilitiesAndEquity = totalLiabilities + totalEquity;

  // Balance sheet equation: Assets = Liabilities + Equity
  const difference = Math.abs(totalAssets - totalLiabilitiesAndEquity);
  const isBalanced = difference < 0.01; // Allow for small rounding differences

  return {
    asOfDate,
    assets: {
      accounts: assetAccounts,
      total: totalAssets,
    },
    liabilities: {
      accounts: liabilityAccounts,
      total: totalLiabilities,
    },
    equity: {
      accounts: equityAccounts,
      retainedEarnings,
      total: totalEquity,
    },
    totalLiabilitiesAndEquity,
    isBalanced,
  };
}

export async function getTrialBalance(asOfDate: Date): Promise<TrialBalance> {
  const startDate = new Date('1970-01-01');

  const accounts = await prisma.account.findMany({
    where: { isActive: true },
    orderBy: [{ type: 'asc' }, { code: 'asc' }],
  });

  const trialBalanceAccounts: TrialBalance['accounts'] = [];
  let totalDebit = new Decimal(0);
  let totalCredit = new Decimal(0);

  for (const account of accounts) {
    const entries = await prisma.journalEntry.findMany({
      where: {
        accountId: account.id,
        transaction: {
          status: 'POSTED',
          date: { gte: startDate, lte: asOfDate },
        },
      },
      select: { debit: true, credit: true },
    });

    let accountDebit = new Decimal(0);
    let accountCredit = new Decimal(0);

    for (const entry of entries) {
      accountDebit = accountDebit.plus(toDecimal(entry.debit));
      accountCredit = accountCredit.plus(toDecimal(entry.credit));
    }

    // Calculate net balance and put it in appropriate column
    const netBalance = accountDebit.minus(accountCredit);
    let debit = 0;
    let credit = 0;

    if (netBalance.greaterThan(0)) {
      debit = netBalance.toNumber();
    } else if (netBalance.lessThan(0)) {
      credit = netBalance.abs().toNumber();
    }

    if (debit !== 0 || credit !== 0) {
      trialBalanceAccounts.push({
        id: account.id,
        code: account.code,
        name: account.name,
        type: account.type,
        debit,
        credit,
      });

      totalDebit = totalDebit.plus(debit);
      totalCredit = totalCredit.plus(credit);
    }
  }

  const difference = totalDebit.minus(totalCredit).abs();
  const isBalanced = difference.lessThan(0.01);

  return {
    asOfDate,
    accounts: trialBalanceAccounts,
    totalDebit: totalDebit.toNumber(),
    totalCredit: totalCredit.toNumber(),
    isBalanced,
  };
}

export async function getAccountLedger(
  accountId: string,
  startDate?: Date,
  endDate?: Date
) {
  const account = await prisma.account.findUnique({
    where: { id: accountId },
  });

  if (!account) {
    throw new Error('Account not found');
  }

  const where: any = {
    accountId,
    transaction: { status: 'POSTED' },
  };

  if (startDate) {
    where.transaction.date = { ...where.transaction.date, gte: startDate };
  }
  if (endDate) {
    where.transaction.date = { ...where.transaction.date, lte: endDate };
  }

  const entries = await prisma.journalEntry.findMany({
    where,
    include: {
      transaction: {
        select: { id: true, number: true, date: true, description: true },
      },
    },
    orderBy: { transaction: { date: 'asc' } },
  });

  let runningBalance = new Decimal(0);

  const ledgerEntries = entries.map((entry) => {
    const debit = toDecimal(entry.debit);
    const credit = toDecimal(entry.credit);

    if (account.normalBalance === 'DEBIT') {
      runningBalance = runningBalance.plus(debit).minus(credit);
    } else {
      runningBalance = runningBalance.plus(credit).minus(debit);
    }

    return {
      id: entry.id,
      date: entry.transaction.date,
      transactionNumber: entry.transaction.number,
      description: entry.description || entry.transaction.description,
      debit: debit.toNumber(),
      credit: credit.toNumber(),
      balance: runningBalance.toNumber(),
    };
  });

  return {
    account: {
      id: account.id,
      code: account.code,
      name: account.name,
      type: account.type,
      normalBalance: account.normalBalance,
    },
    entries: ledgerEntries,
    openingBalance: 0,
    closingBalance: runningBalance.toNumber(),
  };
}

export async function getDashboardSummary() {
  const today = new Date();
  const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);

  // Get accounts receivable balance
  const arAccount = await prisma.account.findUnique({
    where: { code: '1100' },
  });
  const accountsReceivable = arAccount
    ? await getAccountBalanceForPeriod(arAccount.id, arAccount.normalBalance)
    : 0;

  // Get accounts payable balance
  const apAccount = await prisma.account.findUnique({
    where: { code: '2000' },
  });
  const accountsPayable = apAccount
    ? await getAccountBalanceForPeriod(apAccount.id, apAccount.normalBalance)
    : 0;

  // Get month-to-date P&L
  const mtdPnL = await getProfitAndLoss(startOfMonth, today);

  // Get recent transactions count
  const recentTransactionsCount = await prisma.transaction.count({
    where: {
      status: 'POSTED',
      date: { gte: startOfMonth },
    },
  });

  // Get overdue invoices
  const overdueInvoices = await prisma.invoice.findMany({
    where: {
      status: 'OVERDUE',
    },
    select: { id: true, number: true, customerName: true, balanceDue: true, dueDate: true },
    orderBy: { dueDate: 'asc' },
    take: 5,
  });

  const overdueTotal = overdueInvoices.reduce(
    (sum, inv) => sum + toDecimal(inv.balanceDue).toNumber(),
    0
  );

  return {
    accountsReceivable,
    accountsPayable,
    mtdRevenue: mtdPnL.income.total,
    mtdExpenses: mtdPnL.expenses.total,
    mtdNetIncome: mtdPnL.netIncome,
    recentTransactionsCount,
    overdueInvoices,
    overdueTotal,
  };
}
