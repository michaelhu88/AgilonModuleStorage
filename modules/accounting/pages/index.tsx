import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Layout from '../frontend/components/layout/Layout';
import { StatCard, Card, CardHeader, Button, Table, PageLoader, InvoiceStatusBadge } from '../frontend/components/common';
import { DashboardSummary } from '../frontend/types';
import { getDashboardSummary } from '../frontend/api/reports';
import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  FileText,
  CreditCard,
  AlertTriangle,
} from 'lucide-react';

export default function DashboardPage() {
  const router = useRouter();
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchSummary = async () => {
      try {
        const data = await getDashboardSummary();
        setSummary(data);
      } catch (err) {
        setError((err as Error).message);
      } finally {
        setLoading(false);
      }
    };
    fetchSummary();
  }, []);

  if (loading) {
    return (
      <Layout title="Dashboard">
        <PageLoader />
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout title="Dashboard">
        <div className="text-center py-12">
          <p className="text-accent-danger">{error}</p>
        </div>
      </Layout>
    );
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(value);
  };

  return (
    <Layout title="Dashboard">
      <div className="space-y-6">
        {/* Quick Actions */}
        <div className="flex gap-3">
          <Button onClick={() => router.push('/invoices/new')} icon={<FileText className="w-4 h-4" />}>
            New Invoice
          </Button>
          <Button variant="secondary" onClick={() => router.push('/transactions/new')} icon={<CreditCard className="w-4 h-4" />}>
            New Transaction
          </Button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Accounts Receivable"
            value={formatCurrency(summary?.accountsReceivable || 0)}
            icon={<DollarSign className="w-6 h-6" />}
          />
          <StatCard
            title="Accounts Payable"
            value={formatCurrency(summary?.accountsPayable || 0)}
            icon={<DollarSign className="w-6 h-6" />}
          />
          <StatCard
            title="MTD Revenue"
            value={formatCurrency(summary?.mtdRevenue || 0)}
            icon={<TrendingUp className="w-6 h-6" />}
          />
          <StatCard
            title="MTD Net Income"
            value={formatCurrency(summary?.mtdNetIncome || 0)}
            icon={summary?.mtdNetIncome && summary.mtdNetIncome >= 0 ? <TrendingUp className="w-6 h-6" /> : <TrendingDown className="w-6 h-6" />}
          />
        </div>

        {/* Overdue Invoices */}
        {summary?.overdueInvoices && summary.overdueInvoices.length > 0 && (
          <Card>
            <CardHeader
              title="Overdue Invoices"
              subtitle={`${summary.overdueInvoices.length} invoice(s) totaling ${formatCurrency(summary.overdueTotal)}`}
              action={
                <Button variant="ghost" size="sm" onClick={() => router.push('/invoices?status=OVERDUE')}>
                  View All
                </Button>
              }
            />
            <div className="bg-background-tertiary rounded-lg overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-background-primary">
                    <th className="px-4 py-2 text-left text-xs font-medium text-foreground-muted">Invoice</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-foreground-muted">Customer</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-foreground-muted">Due Date</th>
                    <th className="px-4 py-2 text-right text-xs font-medium text-foreground-muted">Balance Due</th>
                    <th className="px-4 py-2 text-right text-xs font-medium text-foreground-muted">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {summary.overdueInvoices.map((invoice) => (
                    <tr key={invoice.id} className="border-b border-background-primary last:border-0">
                      <td className="px-4 py-3 text-sm text-foreground-primary">{invoice.number}</td>
                      <td className="px-4 py-3 text-sm text-foreground-secondary">{invoice.customerName}</td>
                      <td className="px-4 py-3 text-sm text-accent-danger">
                        {new Date(invoice.dueDate).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3 text-sm text-foreground-primary text-right">
                        {formatCurrency(invoice.balanceDue)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => router.push(`/invoices/${invoice.id}`)}
                        >
                          View
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}

        {/* Quick Links */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="cursor-pointer hover:border-accent-primary transition-colors" onClick={() => router.push('/accounts')}>
            <div className="flex items-center">
              <div className="p-3 bg-background-tertiary rounded-lg mr-4">
                <DollarSign className="w-6 h-6 text-accent-primary" />
              </div>
              <div>
                <h3 className="font-medium text-foreground-primary">Chart of Accounts</h3>
                <p className="text-sm text-foreground-muted">Manage accounts</p>
              </div>
            </div>
          </Card>
          <Card className="cursor-pointer hover:border-accent-primary transition-colors" onClick={() => router.push('/reports/profit-loss')}>
            <div className="flex items-center">
              <div className="p-3 bg-background-tertiary rounded-lg mr-4">
                <TrendingUp className="w-6 h-6 text-accent-success" />
              </div>
              <div>
                <h3 className="font-medium text-foreground-primary">Profit & Loss</h3>
                <p className="text-sm text-foreground-muted">View P&L report</p>
              </div>
            </div>
          </Card>
          <Card className="cursor-pointer hover:border-accent-primary transition-colors" onClick={() => router.push('/reports/balance-sheet')}>
            <div className="flex items-center">
              <div className="p-3 bg-background-tertiary rounded-lg mr-4">
                <FileText className="w-6 h-6 text-accent-warning" />
              </div>
              <div>
                <h3 className="font-medium text-foreground-primary">Balance Sheet</h3>
                <p className="text-sm text-foreground-muted">View balance sheet</p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
