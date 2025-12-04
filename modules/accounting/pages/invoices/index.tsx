import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Layout from '../../frontend/components/layout/Layout';
import { Button, Table, Select, PageLoader, EmptyState } from '../../frontend/components/common';
import { InvoiceStatusBadge } from '../../frontend/components/common/Badge';
import { useInvoiceStore } from '../../frontend/store';
import { Invoice } from '../../frontend/types';
import { Plus, Search } from 'lucide-react';

export default function InvoicesPage() {
  const router = useRouter();
  const { invoices, isLoading, fetchInvoices } = useInvoiceStore();
  const [statusFilter, setStatusFilter] = useState((router.query.status as string) || '');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchInvoices();
  }, [fetchInvoices]);

  const filteredInvoices = invoices.filter((invoice) => {
    if (statusFilter && invoice.status !== statusFilter) return false;
    if (searchTerm) {
      const search = searchTerm.toLowerCase();
      return (
        invoice.customerName.toLowerCase().includes(search) ||
        invoice.number.toLowerCase().includes(search)
      );
    }
    return true;
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
  };

  const columns = [
    { key: 'number', header: 'Invoice #', sortable: true },
    {
      key: 'date',
      header: 'Date',
      sortable: true,
      render: (row: Invoice) => new Date(row.date).toLocaleDateString(),
    },
    { key: 'customerName', header: 'Customer', sortable: true },
    {
      key: 'dueDate',
      header: 'Due Date',
      render: (row: Invoice) => {
        const dueDate = new Date(row.dueDate);
        const isOverdue = dueDate < new Date() && row.status !== 'PAID' && row.status !== 'CANCELLED';
        return (
          <span className={isOverdue ? 'text-accent-danger' : ''}>
            {dueDate.toLocaleDateString()}
          </span>
        );
      },
    },
    {
      key: 'status',
      header: 'Status',
      render: (row: Invoice) => <InvoiceStatusBadge status={row.status} />,
    },
    {
      key: 'total',
      header: 'Total',
      className: 'text-right',
      render: (row: Invoice) => formatCurrency(Number(row.total)),
    },
    {
      key: 'balanceDue',
      header: 'Balance',
      className: 'text-right',
      render: (row: Invoice) => formatCurrency(Number(row.balanceDue)),
    },
  ];

  if (isLoading && invoices.length === 0) {
    return (
      <Layout title="Invoices">
        <PageLoader />
      </Layout>
    );
  }

  return (
    <Layout title="Invoices">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground-muted" />
              <input
                type="text"
                placeholder="Search invoices..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 bg-background-tertiary border border-background-tertiary rounded-lg text-sm text-foreground-primary placeholder-foreground-muted w-64"
              />
            </div>
            <Select
              options={[
                { value: '', label: 'All Status' },
                { value: 'DRAFT', label: 'Draft' },
                { value: 'SENT', label: 'Sent' },
                { value: 'PAID', label: 'Paid' },
                { value: 'PARTIAL', label: 'Partial' },
                { value: 'OVERDUE', label: 'Overdue' },
                { value: 'CANCELLED', label: 'Cancelled' },
              ]}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            />
          </div>
          <Button onClick={() => router.push('/invoices/new')} icon={<Plus className="w-4 h-4" />}>
            New Invoice
          </Button>
        </div>

        {/* Invoice List */}
        {filteredInvoices.length === 0 ? (
          <EmptyState
            title="No invoices found"
            description="Create your first invoice to get started"
            action={{
              label: 'New Invoice',
              onClick: () => router.push('/invoices/new'),
            }}
          />
        ) : (
          <Table
            columns={columns}
            data={filteredInvoices}
            keyField="id"
            onRowClick={(row) => router.push(`/invoices/${row.id}`)}
          />
        )}
      </div>
    </Layout>
  );
}
