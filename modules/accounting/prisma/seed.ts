import { PrismaClient, AccountType } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Create default accounts
  const accounts = [
    // Assets (1xxx)
    { code: '1000', name: 'Cash', type: AccountType.ASSET, normalBalance: 'DEBIT', isSystem: true },
    { code: '1100', name: 'Accounts Receivable', type: AccountType.ASSET, normalBalance: 'DEBIT', isSystem: true },
    { code: '1200', name: 'Bank Account', type: AccountType.ASSET, normalBalance: 'DEBIT', isSystem: true },
    { code: '1300', name: 'Inventory', type: AccountType.ASSET, normalBalance: 'DEBIT', isSystem: false },
    { code: '1400', name: 'Prepaid Expenses', type: AccountType.ASSET, normalBalance: 'DEBIT', isSystem: false },

    // Liabilities (2xxx)
    { code: '2000', name: 'Accounts Payable', type: AccountType.LIABILITY, normalBalance: 'CREDIT', isSystem: true },
    { code: '2100', name: 'Tax Payable', type: AccountType.LIABILITY, normalBalance: 'CREDIT', isSystem: true },
    { code: '2200', name: 'Accrued Expenses', type: AccountType.LIABILITY, normalBalance: 'CREDIT', isSystem: false },
    { code: '2300', name: 'Unearned Revenue', type: AccountType.LIABILITY, normalBalance: 'CREDIT', isSystem: false },

    // Equity (3xxx)
    { code: '3000', name: "Owner's Equity", type: AccountType.EQUITY, normalBalance: 'CREDIT', isSystem: true },
    { code: '3100', name: 'Retained Earnings', type: AccountType.EQUITY, normalBalance: 'CREDIT', isSystem: true },

    // Income (4xxx)
    { code: '4000', name: 'Sales Revenue', type: AccountType.INCOME, normalBalance: 'CREDIT', isSystem: true },
    { code: '4100', name: 'Service Revenue', type: AccountType.INCOME, normalBalance: 'CREDIT', isSystem: false },
    { code: '4200', name: 'Interest Income', type: AccountType.INCOME, normalBalance: 'CREDIT', isSystem: false },
    { code: '4900', name: 'Other Income', type: AccountType.INCOME, normalBalance: 'CREDIT', isSystem: false },

    // Expenses (5xxx)
    { code: '5000', name: 'Cost of Goods Sold', type: AccountType.EXPENSE, normalBalance: 'DEBIT', isSystem: true },
    { code: '5100', name: 'Operating Expenses', type: AccountType.EXPENSE, normalBalance: 'DEBIT', isSystem: true },
    { code: '5200', name: 'Salaries & Wages', type: AccountType.EXPENSE, normalBalance: 'DEBIT', isSystem: false },
    { code: '5300', name: 'Rent Expense', type: AccountType.EXPENSE, normalBalance: 'DEBIT', isSystem: false },
    { code: '5400', name: 'Utilities Expense', type: AccountType.EXPENSE, normalBalance: 'DEBIT', isSystem: false },
    { code: '5500', name: 'Office Supplies', type: AccountType.EXPENSE, normalBalance: 'DEBIT', isSystem: false },
    { code: '5600', name: 'Depreciation Expense', type: AccountType.EXPENSE, normalBalance: 'DEBIT', isSystem: false },
    { code: '5900', name: 'Other Expenses', type: AccountType.EXPENSE, normalBalance: 'DEBIT', isSystem: false },
  ];

  for (const account of accounts) {
    await prisma.account.upsert({
      where: { code: account.code },
      update: {},
      create: account,
    });
  }

  console.log(`Created ${accounts.length} accounts`);

  // Create number sequences
  const sequences = [
    { name: 'TRANSACTION', prefix: 'TXN', currentValue: 0, padLength: 6 },
    { name: 'INVOICE', prefix: 'INV', currentValue: 0, padLength: 6 },
    { name: 'PAYMENT', prefix: 'PMT', currentValue: 0, padLength: 6 },
  ];

  for (const sequence of sequences) {
    await prisma.sequence.upsert({
      where: { name: sequence.name },
      update: {},
      create: sequence,
    });
  }

  console.log(`Created ${sequences.length} sequences`);

  // Create default settings
  const settings = [
    { key: 'currency', value: 'USD', type: 'string' },
    { key: 'taxRate', value: '0', type: 'number' },
    { key: 'fiscalYearStart', value: '01-01', type: 'string' },
    { key: 'invoicePrefix', value: 'INV', type: 'string' },
    { key: 'paymentPrefix', value: 'PMT', type: 'string' },
    { key: 'transactionPrefix', value: 'TXN', type: 'string' },
  ];

  for (const setting of settings) {
    await prisma.setting.upsert({
      where: { key: setting.key },
      update: {},
      create: setting,
    });
  }

  console.log(`Created ${settings.length} settings`);

  console.log('Database seeding completed!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
