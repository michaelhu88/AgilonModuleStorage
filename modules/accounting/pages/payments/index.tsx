import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Layout from '../../frontend/components/layout/Layout';
import { Button, Table, Select, PageLoader, EmptyState } from '../../frontend/components/common';
import { usePaymentStore } from '../../frontend/store';
import { Payment } from '../../frontend/types';
import { Search } from 'lucide-react';

export default function PaymentsPage() {
  const router = useRouter();
  const { payments, isLoading, fetchPayments } = usePaymentStore();
  const [methodFilter, setMethodFilter] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchPayments();
  }, [fetchPayments]);

  const filteredPayments = payments.filter((payment) => {
    if (methodFilter && payment.method !== methodFilter) return false;
    if (searchTerm) {
      const search = searchTerm.toLowerCase();
      return (
        payment.number.toLowerCase().includes(search) ||
        (payment.invoice?.customerName?.toLowerCase().includes(search) ?? false) ||
        (payment.reference?.toLowerCase().includes(search) ?? false)
      );
    }
    return true;
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
  };

  const columns = [
    { key: 'number', header: 'Payment #', sortable: true },
    {
      key: 'date',
      header: 'Date',
      sortable: true,
      render: (row: Payment) => new Date(row.date).toLocaleDateString(),
    },
    {
      key: 'invoice',
      header: 'Invoice',
      render: (row: Payment) => row.invoice?.number || '-',
    },
    {
      key: 'customer',
      header: 'Customer',
      render: (row: Payment) => row.invoice?.customerName || '-',
    },
    {
      key: 'method',
      header: 'Method',
      render: (row: Payment) => row.method.replace('_', ' '),
    },
    { key: 'reference', header: 'Reference' },
    {
      key: 'amount',
      header: 'Amount',
      className: 'text-right',
      render: (row: Payment) => formatCurrency(Number(row.amount)),
    },
  ];

  if (isLoading && payments.length === 0) {
    return (
      <Layout title="Payments">
        <PageLoader />
      </Layout>
    );
  }

  return (
    <Layout title="Payments">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground-muted" />
              <input
                type="text"
                placeholder="Search payments..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 bg-background-tertiary border border-background-tertiary rounded-lg text-sm text-foreground-primary placeholder-foreground-muted w-64"
              />
            </div>
            <Select
              options={[
                { value: '', label: 'All Methods' },
                { value: 'CASH', label: 'Cash' },
                { value: 'CHECK', label: 'Check' },
                { value: 'BANK_TRANSFER', label: 'Bank Transfer' },
                { value: 'CREDIT_CARD', label: 'Credit Card' },
                { value: 'OTHER', label: 'Other' },
              ]}
              value={methodFilter}
              onChange={(e) => setMethodFilter(e.target.value)}
            />
          </div>
        </div>

        {/* Payment List */}
        {filteredPayments.length === 0 ? (
          <EmptyState
            title="No payments found"
            description="Payments will appear here when recorded against invoices"
          />
        ) : (
          <Table
            columns={columns}
            data={filteredPayments}
            keyField="id"
            onRowClick={(row) => row.invoice?.id && router.push(`/invoices/${row.invoice.id}`)}
          />
        )}
      </div>
    </Layout>
  );
}
