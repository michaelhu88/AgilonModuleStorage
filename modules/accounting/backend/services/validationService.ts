import Decimal from 'decimal.js';
import { toDecimal } from '../lib/utils';
import { UnbalancedTransactionError, ValidationError } from '../lib/errors';

export interface JournalEntryInput {
  accountId: string;
  description?: string;
  debit: number | string | Decimal;
  credit: number | string | Decimal;
}

export interface ValidationResult {
  isValid: boolean;
  totalDebit: number;
  totalCredit: number;
  difference: number;
  errors: string[];
}

export function validateDoubleEntry(entries: JournalEntryInput[]): ValidationResult {
  const errors: string[] = [];

  if (!entries || entries.length === 0) {
    errors.push('Transaction must have at least one journal entry');
    return {
      isValid: false,
      totalDebit: 0,
      totalCredit: 0,
      difference: 0,
      errors,
    };
  }

  let totalDebit = new Decimal(0);
  let totalCredit = new Decimal(0);

  for (let i = 0; i < entries.length; i++) {
    const entry = entries[i];
    const debit = toDecimal(entry.debit || 0);
    const credit = toDecimal(entry.credit || 0);

    if (debit.isNegative()) {
      errors.push(`Entry ${i + 1}: Debit amount cannot be negative`);
    }
    if (credit.isNegative()) {
      errors.push(`Entry ${i + 1}: Credit amount cannot be negative`);
    }
    if (debit.greaterThan(0) && credit.greaterThan(0)) {
      errors.push(`Entry ${i + 1}: Entry cannot have both debit and credit`);
    }
    if (debit.isZero() && credit.isZero()) {
      errors.push(`Entry ${i + 1}: Entry must have either a debit or credit amount`);
    }
    if (!entry.accountId) {
      errors.push(`Entry ${i + 1}: Account is required`);
    }

    totalDebit = totalDebit.plus(debit);
    totalCredit = totalCredit.plus(credit);
  }

  const difference = totalDebit.minus(totalCredit).abs();
  const isBalanced = totalDebit.equals(totalCredit);

  if (!isBalanced) {
    errors.push(
      `Transaction is unbalanced: Debits (${totalDebit.toFixed(2)}) do not equal Credits (${totalCredit.toFixed(2)})`
    );
  }

  if (totalDebit.isZero() && totalCredit.isZero()) {
    errors.push('Transaction must have non-zero amounts');
  }

  return {
    isValid: errors.length === 0,
    totalDebit: totalDebit.toNumber(),
    totalCredit: totalCredit.toNumber(),
    difference: difference.toNumber(),
    errors,
  };
}

export function assertDoubleEntry(entries: JournalEntryInput[]): void {
  const result = validateDoubleEntry(entries);

  if (!result.isValid) {
    if (result.difference > 0) {
      throw new UnbalancedTransactionError(result.totalDebit, result.totalCredit);
    }
    throw new ValidationError('Invalid journal entries', { errors: result.errors });
  }
}

export function validatePositiveAmount(amount: number | string | Decimal, fieldName: string): void {
  const value = toDecimal(amount);
  if (value.isNegative() || value.isZero()) {
    throw new ValidationError(`${fieldName} must be a positive number`);
  }
}

export function validateNonNegativeAmount(amount: number | string | Decimal, fieldName: string): void {
  const value = toDecimal(amount);
  if (value.isNegative()) {
    throw new ValidationError(`${fieldName} cannot be negative`);
  }
}

export function validateDateRange(startDate: Date, endDate: Date): void {
  if (startDate > endDate) {
    throw new ValidationError('Start date must be before or equal to end date');
  }
}

export function validateFutureDate(date: Date, allowToday: boolean = true): void {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const checkDate = new Date(date);
  checkDate.setHours(0, 0, 0, 0);

  if (allowToday && checkDate < today) {
    throw new ValidationError('Date cannot be in the past');
  }
  if (!allowToday && checkDate <= today) {
    throw new ValidationError('Date must be in the future');
  }
}
