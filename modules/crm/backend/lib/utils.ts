import Decimal from 'decimal.js';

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

export function getFullName(firstName: string, lastName: string): string {
  return `${firstName} ${lastName}`.trim();
}

export function sumDecimals(values: (number | string | Decimal)[]): Decimal {
  return values.reduce((sum, val) => sum.plus(toDecimal(val)), new Decimal(0));
}

export function calculateWinRate(wonDeals: number, totalClosedDeals: number): number {
  if (totalClosedDeals === 0) return 0;
  return Math.round((wonDeals / totalClosedDeals) * 100);
}

export function isOverdue(dueDate: Date | null | undefined): boolean {
  if (!dueDate) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return new Date(dueDate) < today;
}
