import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Layout from '../../frontend/components/layout/Layout';
import { Button, Table, Select, PageLoader, EmptyState } from '../../frontend/components/common';
import { TransactionStatusBadge } from '../../frontend/components/common/Badge';
import { useTransactionStore } from '../../frontend/store';
import { Transaction } from '../../frontend/types';
import { Plus, Search } from 'lucide-react';

export default function TransactionsPage() {
  const router = useRouter();
  const { transactions, isLoading, fetchTransactions } = useTransactionStore();
  const [statusFilter, setStatusFilter] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  const filteredTransactions = transactions.filter((transaction) => {
    if (statusFilter && transaction.status !== statusFilter) return false;
    if (searchTerm) {
      const search = searchTerm.toLowerCase();
      return (
        transaction.description.toLowerCase().includes(search) ||
        transaction.number.toLowerCase().includes(search) ||
        (transaction.reference?.toLowerCase().includes(search) ?? false)
      );
    }
    return true;
  });

  const formatCurrency = (entries: Transaction['journalEntries']) => {
    const total = entries.reduce((sum, e) => sum + Number(e.debit), 0);
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(total);
  };

  const columns = [
    { key: 'number', header: 'Number', sortable: true },
    {
      key: 'date',
      header: 'Date',
      sortable: true,
      render: (row: Transaction) => new Date(row.date).toLocaleDateString(),
    },
    { key: 'description', header: 'Description' },
    { key: 'reference', header: 'Reference' },
    {
      key: 'status',
      header: 'Status',
      render: (row: Transaction) => <TransactionStatusBadge status={row.status} />,
    },
    {
      key: 'amount',
      header: 'Amount',
      className: 'text-right',
      render: (row: Transaction) => formatCurrency(row.journalEntries),
    },
  ];

  if (isLoading && transactions.length === 0) {
    return (
      <Layout title="Transactions">
        <PageLoader />
      </Layout>
    );
  }

  return (
    <Layout title="Transactions">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground-muted" />
              <input
                type="text"
                placeholder="Search transactions..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 bg-background-tertiary border border-background-tertiary rounded-lg text-sm text-foreground-primary placeholder-foreground-muted w-64"
              />
            </div>
            <Select
              options={[
                { value: '', label: 'All Status' },
                { value: 'DRAFT', label: 'Draft' },
                { value: 'POSTED', label: 'Posted' },
                { value: 'VOIDED', label: 'Voided' },
              ]}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            />
          </div>
          <Button onClick={() => router.push('/transactions/new')} icon={<Plus className="w-4 h-4" />}>
            New Transaction
          </Button>
        </div>

        {/* Transaction List */}
        {filteredTransactions.length === 0 ? (
          <EmptyState
            title="No transactions found"
            description="Create your first transaction to get started"
            action={{
              label: 'New Transaction',
              onClick: () => router.push('/transactions/new'),
            }}
          />
        ) : (
          <Table
            columns={columns}
            data={filteredTransactions}
            keyField="id"
            onRowClick={(row) => router.push(`/transactions/${row.id}`)}
          />
        )}
      </div>
    </Layout>
  );
}
