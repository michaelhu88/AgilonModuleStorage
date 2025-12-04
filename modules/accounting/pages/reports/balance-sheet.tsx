import React, { useState } from 'react';
import { useRouter } from 'next/router';
import Layout from '../../frontend/components/layout/Layout';
import { Button, Card, CardHeader, PageLoader } from '../../frontend/components/common';
import { SingleDateFilter } from '../../frontend/components/reports/ReportFilters';
import { BalanceSheetReport } from '../../frontend/types';
import { getBalanceSheet } from '../../frontend/api/reports';
import { ArrowLeft, CheckCircle, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';

export default function BalanceSheetPage() {
  const router = useRouter();
  const [asOfDate, setAsOfDate] = useState<Date | null>(new Date());
  const [report, setReport] = useState<BalanceSheetReport | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchReport = async () => {
    if (!asOfDate) {
      toast.error('Please select a date');
      return;
    }

    setLoading(true);
    try {
      const data = await getBalanceSheet(asOfDate.toISOString());
      setReport(data);
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
  };

  return (
    <Layout title="Balance Sheet">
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
              title="Balance Sheet"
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

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Assets */}
              <div>
                <h3 className="text-sm font-semibold text-accent-primary mb-3 uppercase tracking-wide">Assets</h3>
                <div className="bg-background-tertiary rounded-lg overflow-hidden">
                  <table className="w-full">
                    <tbody>
                      {report.assets.accounts.length === 0 ? (
                        <tr>
                          <td colSpan={2} className="px-4 py-3 text-sm text-foreground-muted">No assets</td>
                        </tr>
                      ) : (
                        report.assets.accounts.map((account) => (
                          <tr key={account.id} className="border-b border-background-primary last:border-0">
                            <td className="px-4 py-3 text-sm text-foreground-primary">
                              <span className="text-foreground-muted mr-2">{account.code}</span>
                              {account.name}
                            </td>
                            <td className="px-4 py-3 text-sm text-foreground-primary text-right">
                              {formatCurrency(account.balance)}
                            </td>
                          </tr>
                        ))
                      )}
                      <tr className="bg-blue-500/10">
                        <td className="px-4 py-3 text-sm font-semibold text-accent-primary">Total Assets</td>
                        <td className="px-4 py-3 text-sm font-semibold text-accent-primary text-right">
                          {formatCurrency(report.assets.total)}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Liabilities & Equity */}
              <div className="space-y-6">
                {/* Liabilities */}
                <div>
                  <h3 className="text-sm font-semibold text-accent-warning mb-3 uppercase tracking-wide">Liabilities</h3>
                  <div className="bg-background-tertiary rounded-lg overflow-hidden">
                    <table className="w-full">
                      <tbody>
                        {report.liabilities.accounts.length === 0 ? (
                          <tr>
                            <td colSpan={2} className="px-4 py-3 text-sm text-foreground-muted">No liabilities</td>
                          </tr>
                        ) : (
                          report.liabilities.accounts.map((account) => (
                            <tr key={account.id} className="border-b border-background-primary last:border-0">
                              <td className="px-4 py-3 text-sm text-foreground-primary">
                                <span className="text-foreground-muted mr-2">{account.code}</span>
                                {account.name}
                              </td>
                              <td className="px-4 py-3 text-sm text-foreground-primary text-right">
                                {formatCurrency(account.balance)}
                              </td>
                            </tr>
                          ))
                        )}
                        <tr className="bg-amber-500/10">
                          <td className="px-4 py-3 text-sm font-semibold text-accent-warning">Total Liabilities</td>
                          <td className="px-4 py-3 text-sm font-semibold text-accent-warning text-right">
                            {formatCurrency(report.liabilities.total)}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Equity */}
                <div>
                  <h3 className="text-sm font-semibold text-accent-success mb-3 uppercase tracking-wide">Equity</h3>
                  <div className="bg-background-tertiary rounded-lg overflow-hidden">
                    <table className="w-full">
                      <tbody>
                        {report.equity.accounts.map((account) => (
                          <tr key={account.id} className="border-b border-background-primary">
                            <td className="px-4 py-3 text-sm text-foreground-primary">
                              <span className="text-foreground-muted mr-2">{account.code}</span>
                              {account.name}
                            </td>
                            <td className="px-4 py-3 text-sm text-foreground-primary text-right">
                              {formatCurrency(account.balance)}
                            </td>
                          </tr>
                        ))}
                        <tr className="border-b border-background-primary">
                          <td className="px-4 py-3 text-sm text-foreground-primary italic">
                            Retained Earnings
                          </td>
                          <td className="px-4 py-3 text-sm text-foreground-primary text-right">
                            {formatCurrency(report.equity.retainedEarnings)}
                          </td>
                        </tr>
                        <tr className="bg-green-500/10">
                          <td className="px-4 py-3 text-sm font-semibold text-accent-success">Total Equity</td>
                          <td className="px-4 py-3 text-sm font-semibold text-accent-success text-right">
                            {formatCurrency(report.equity.total)}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Total Liabilities + Equity */}
                <div className="bg-background-tertiary rounded-lg p-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-semibold text-foreground-primary">Total Liabilities & Equity</span>
                    <span className="text-lg font-bold text-foreground-primary">
                      {formatCurrency(report.totalLiabilitiesAndEquity)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        )}
      </div>
    </Layout>
  );
}
