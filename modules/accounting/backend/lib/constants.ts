export const ACCOUNT_TYPES = {
  ASSET: 'ASSET',
  LIABILITY: 'LIABILITY',
  EQUITY: 'EQUITY',
  INCOME: 'INCOME',
  EXPENSE: 'EXPENSE',
} as const;

export const TRANSACTION_STATUS = {
  DRAFT: 'DRAFT',
  POSTED: 'POSTED',
  VOIDED: 'VOIDED',
} as const;

export const INVOICE_STATUS = {
  DRAFT: 'DRAFT',
  SENT: 'SENT',
  PAID: 'PAID',
  PARTIAL: 'PARTIAL',
  OVERDUE: 'OVERDUE',
  CANCELLED: 'CANCELLED',
} as const;

export const PAYMENT_METHODS = {
  CASH: 'CASH',
  CHECK: 'CHECK',
  BANK_TRANSFER: 'BANK_TRANSFER',
  CREDIT_CARD: 'CREDIT_CARD',
  OTHER: 'OTHER',
} as const;

export const NORMAL_BALANCE = {
  DEBIT: 'DEBIT',
  CREDIT: 'CREDIT',
} as const;

// System account codes for auto-generated entries
export const SYSTEM_ACCOUNTS = {
  CASH: '1000',
  ACCOUNTS_RECEIVABLE: '1100',
  BANK_ACCOUNT: '1200',
  ACCOUNTS_PAYABLE: '2000',
  TAX_PAYABLE: '2100',
  SALES_REVENUE: '4000',
} as const;

export const SEQUENCE_NAMES = {
  TRANSACTION: 'TRANSACTION',
  INVOICE: 'INVOICE',
  PAYMENT: 'PAYMENT',
} as const;
