import { prisma } from './prisma';
import { SEQUENCE_NAMES, SYSTEM_ACCOUNTS } from './constants';
import Decimal from 'decimal.js';

export async function generateSequenceNumber(sequenceName: string): Promise<string> {
  const sequence = await prisma.sequence.findUnique({
    where: { name: sequenceName },
  });

  if (!sequence) {
    throw new Error(`Sequence ${sequenceName} not found`);
  }

  const newValue = sequence.currentValue + 1;
  const year = new Date().getFullYear();
  const paddedNumber = String(newValue).padStart(sequence.padLength, '0');
  const number = `${sequence.prefix}-${year}-${paddedNumber}`;

  await prisma.sequence.update({
    where: { name: sequenceName },
    data: { currentValue: newValue },
  });

  return number;
}

export async function getSystemAccountId(accountCode: string): Promise<string> {
  const account = await prisma.account.findUnique({
    where: { code: accountCode },
    select: { id: true },
  });

  if (!account) {
    throw new Error(`System account ${accountCode} not found`);
  }

  return account.id;
}

export async function getSystemAccounts(): Promise<Record<string, string>> {
  const accounts = await prisma.account.findMany({
    where: {
      code: {
        in: Object.values(SYSTEM_ACCOUNTS),
      },
    },
    select: { id: true, code: true },
  });

  const accountMap: Record<string, string> = {};
  for (const account of accounts) {
    accountMap[account.code] = account.id;
  }

  return accountMap;
}

export function toDecimal(value: number | string | Decimal): Decimal {
  return new Decimal(value);
}

export function formatCurrency(value: number | string | Decimal, currency: string = 'USD'): string {
  const numValue = toDecimal(value).toNumber();
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  }).format(numValue);
}

export function parseDate(dateString: string | Date): Date {
  if (dateString instanceof Date) return dateString;
  return new Date(dateString);
}

export function formatDate(date: Date): string {
  return date.toISOString().split('T')[0];
}

export function isValidUUID(str: string): boolean {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(str);
}

export function calculatePercentage(amount: Decimal, percentage: Decimal): Decimal {
  return amount.mul(percentage).div(100);
}

export function sumDecimals(values: (number | string | Decimal)[]): Decimal {
  return values.reduce((sum, val) => sum.plus(toDecimal(val)), new Decimal(0));
}
