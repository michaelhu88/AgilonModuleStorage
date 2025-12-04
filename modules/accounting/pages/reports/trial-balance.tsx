import React, { useState } from 'react';
import { useRouter } from 'next/router';
import Layout from '../../frontend/components/layout/Layout';
import { Button, Card, CardHeader, PageLoader } from '../../frontend/components/common';
import { AccountTypeBadge } from '../../frontend/components/common/Badge';
import { SingleDateFilter } from '../../frontend/components/reports/ReportFilters';
import { TrialBalance } from '../../frontend/types';
import { getTrialBalance } from '../../frontend/api/reports';
import { ArrowLeft, CheckCircle, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';

export default function TrialBalancePage() {
  const router = useRouter();
  const [asOfDate, setAsOfDate] = useState<Date | null>(new Date());
  const [report, setReport] = useState<TrialBalance | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchReport = async () => {
    if (!asOfDate) {
      toast.error('Please select a date');
      return;
    }

    setLoading(true);
    try {
      const data = await getTrialBalance(asOfDate.toISOString());
      setReport(data);
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    if (amount === 0) return '-';
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
  };

  return (
    <Layout title="Trial Balance">
      <div className="space-y-6">
        <Button variant="ghost" onClick={() => router.push('/reports')} icon={<ArrowLeft className="w-4 h-4" />}>
          Back to Reports
        </Button>

        <SingleDateFilter
          label="As of Date"
          date={asOfDate}
          onChange={setAsOfDate}
          onApply={fetchReport}
          loading={loading}
        />

        {loading && <PageLoader />}

        {report && !loading && (
          <Card>
            <CardHeader
              title="Trial Balance"
              subtitle={`As of ${new Date(report.asOfDate).toLocaleDateString()}`}
              action={
                report.isBalanced ? (
                  <div className="flex items-center text-accent-success text-sm">
                    <CheckCircle className="w-4 h-4 mr-1" />
                    Balanced
                  </div>
                ) : (
                  <div className="flex items-center text-accent-danger text-sm">
                    <AlertCircle className="w-4 h-4 mr-1" />
                    Unbalanced
                  </div>
                )
              }
            />

            <div className="bg-background-tertiary rounded-lg overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-background-primary">
                    <th className="px-4 py-3 text-left text-xs font-medium text-foreground-muted">Code</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-foreground-muted">Account Name</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-foreground-muted">Type</th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-foreground-muted">Debit</th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-foreground-muted">Credit</th>
                  </tr>
                </thead>
                <tbody>
                  {report.accounts.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-8 text-center text-foreground-muted">
                        No transactions recorded
                      </td>
                    </tr>
                  ) : (
                    report.accounts.map((account) => (
                      <tr key={account.id} className="border-b border-background-primary last:border-0">
                        <td className="px-4 py-3 text-sm text-foreground-muted">{account.code}</td>
                        <td className="px-4 py-3 text-sm text-foreground-primary">{account.name}</td>
                        <td className="px-4 py-3">
                          <AccountTypeBadge type={account.type} />
                        </td>
                        <td className="px-4 py-3 text-sm text-foreground-primary text-right">
                          {formatCurrency(account.debit)}
                        </td>
                        <td className="px-4 py-3 text-sm text-foreground-primary text-right">
                          {formatCurrency(account.credit)}
                        </td>
                      </tr>
                    ))
                  )}
                  {/* Totals Row */}
                  <tr className="bg-background-secondary">
                    <td colSpan={3} className="px-4 py-3 text-sm font-semibold text-foreground-primary text-right">
                      Totals:
                    </td>
                    <td className="px-4 py-3 text-sm font-semibold text-foreground-primary text-right">
                      {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(report.totalDebit)}
                    </td>
                    <td className="px-4 py-3 text-sm font-semibold text-foreground-primary text-right">
                      {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(report.totalCredit)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {!report.isBalanced && (
              <div className="mt-4 p-4 bg-red-500/10 rounded-lg border border-accent-danger">
                <p className="text-sm text-accent-danger">
                  <AlertCircle className="w-4 h-4 inline mr-2" />
                  Warning: Trial balance is not balanced. Difference: {' '}
                  {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(
                    Math.abs(report.totalDebit - report.totalCredit)
                  )}
                </p>
              </div>
            )}
          </Card>
        )}
      </div>
    </Layout>
  );
}
