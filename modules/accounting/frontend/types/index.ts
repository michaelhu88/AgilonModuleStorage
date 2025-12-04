// ============================================
// ENUMS
// ============================================

export type AccountType = 'ASSET' | 'LIABILITY' | 'EQUITY' | 'INCOME' | 'EXPENSE';
export type TransactionStatus = 'DRAFT' | 'POSTED' | 'VOIDED';
export type InvoiceStatus = 'DRAFT' | 'SENT' | 'PAID' | 'PARTIAL' | 'OVERDUE' | 'CANCELLED';
export type PaymentMethod = 'CASH' | 'CHECK' | 'BANK_TRANSFER' | 'CREDIT_CARD' | 'OTHER';

// ============================================
// ACCOUNTS
// ============================================

export interface Account {
  id: string;
  code: string;
  name: string;
  type: AccountType;
  description: string | null;
  parentId: string | null;
  isActive: boolean;
  isSystem: boolean;
  normalBalance: string;
  createdAt: string;
  updatedAt: string;
  parent?: { id: string; name: string; code: string } | null;
  children?: { id: string; name: string; code: string }[];
}

export interface AccountWithBalance extends Account {
  balance: number;
}

export interface CreateAccountInput {
  code: string;
  name: string;
  type: AccountType;
  description?: string;
  parentId?: string;
}

export interface UpdateAccountInput {
  name?: string;
  description?: string;
  parentId?: string | null;
  isActive?: boolean;
}

// ============================================
// TRANSACTIONS
// ============================================

export interface JournalEntry {
  id: string;
  transactionId: string;
  accountId: string;
  description: string | null;
  debit: number;
  credit: number;
  account: {
    id: string;
    code: string;
    name: string;
    type: AccountType;
  };
}

export interface Transaction {
  id: string;
  number: string;
  date: string;
  description: string;
  reference: string | null;
  status: TransactionStatus;
  sourceType: string | null;
  sourceId: string | null;
  journalEntries: JournalEntry[];
  createdAt: string;
  updatedAt: string;
}

export interface JournalEntryInput {
  accountId: string;
  description?: string;
  debit: number;
  credit: number;
}

export interface CreateTransactionInput {
  date: string;
  description: string;
  reference?: string;
  entries: JournalEntryInput[];
  autoPost?: boolean;
}

export interface UpdateTransactionInput {
  date?: string;
  description?: string;
  reference?: string;
  entries?: JournalEntryInput[];
}

// ============================================
// INVOICES
// ============================================

export interface InvoiceItem {
  id: string;
  invoiceId: string;
  description: string;
  quantity: number;
  unitPrice: number;
  amount: number;
  accountId: string | null;
}

export interface Invoice {
  id: string;
  number: string;
  date: string;
  dueDate: string;
  status: InvoiceStatus;
  customerName: string;
  customerEmail: string | null;
  customerAddress: string | null;
  subtotal: number;
  taxRate: number;
  taxAmount: number;
  total: number;
  balanceDue: number;
  notes: string | null;
  items: InvoiceItem[];
  payments: Payment[];
  createdAt: string;
  updatedAt: string;
}

export interface InvoiceItemInput {
  description: string;
  quantity: number;
  unitPrice: number;
  accountId?: string;
}

export interface CreateInvoiceInput {
  date: string;
  dueDate: string;
  customerName: string;
  customerEmail?: string;
  customerAddress?: string;
  notes?: string;
  taxRate?: number;
  items: InvoiceItemInput[];
}

export interface UpdateInvoiceInput {
  date?: string;
  dueDate?: string;
  customerName?: string;
  customerEmail?: string;
  customerAddress?: string;
  notes?: string;
  taxRate?: number;
  items?: InvoiceItemInput[];
}

// ============================================
// PAYMENTS
// ============================================

export interface Payment {
  id: string;
  number: string;
  date: string;
  amount: number;
  method: PaymentMethod;
  reference: string | null;
  notes: string | null;
  invoiceId: string;
  invoice?: {
    id: string;
    number: string;
    customerName: string;
    total: number;
  };
  createdAt: string;
  updatedAt: string;
}

export interface CreatePaymentInput {
  invoiceId: string;
  date: string;
  amount: number;
  method?: PaymentMethod;
  reference?: string;
  notes?: string;
}

// ============================================
// REPORTS
// ============================================

export interface AccountBalance {
  id: string;
  code: string;
  name: string;
  type: AccountType;
  balance: number;
}

export interface ProfitLossReport {
  period: {
    startDate: string;
    endDate: string;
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
  asOfDate: string;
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
  asOfDate: string;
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

export interface DashboardSummary {
  accountsReceivable: number;
  accountsPayable: number;
  mtdRevenue: number;
  mtdExpenses: number;
  mtdNetIncome: number;
  recentTransactionsCount: number;
  overdueInvoices: {
    id: string;
    number: string;
    customerName: string;
    balanceDue: number;
    dueDate: string;
  }[];
  overdueTotal: number;
}

// ============================================
// API RESPONSE
// ============================================

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: Record<string, unknown>;
  };
}

// ============================================
// FILTERS
// ============================================

export interface AccountFilters {
  type?: AccountType;
  isActive?: boolean;
  search?: string;
  parentId?: string | null;
}

export interface TransactionFilters {
  status?: TransactionStatus;
  startDate?: string;
  endDate?: string;
  search?: string;
  accountId?: string;
}

export interface InvoiceFilters {
  status?: InvoiceStatus;
  startDate?: string;
  endDate?: string;
  customerName?: string;
  search?: string;
}

export interface PaymentFilters {
  invoiceId?: string;
  startDate?: string;
  endDate?: string;
  method?: PaymentMethod;
}

// ============================================
// UI STATE
// ============================================

export interface DateRange {
  startDate: string;
  endDate: string;
}

export interface Toast {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  message: string;
  duration?: number;
}
