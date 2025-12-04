import React, { useState } from 'react';
import { useRouter } from 'next/router';
import Layout from '../../frontend/components/layout/Layout';
import { Button, Card, CardHeader, PageLoader } from '../../frontend/components/common';
import ReportFilters from '../../frontend/components/reports/ReportFilters';
import { ProfitLossReport } from '../../frontend/types';
import { getProfitAndLoss } from '../../frontend/api/reports';
import { ArrowLeft, Download } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ProfitLossPage() {
  const router = useRouter();
  const [startDate, setStartDate] = useState<Date | null>(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const [endDate, setEndDate] = useState<Date | null>(new Date());
  const [report, setReport] = useState<ProfitLossReport | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchReport = async () => {
    if (!startDate || !endDate) {
      toast.error('Please select both start and end dates');
      return;
    }

    setLoading(true);
    try {
      const data = await getProfitAndLoss(
        startDate.toISOString(),
        endDate.toISOString()
      );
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
    <Layout title="Profit & Loss Report">
      <div className="space-y-6">
        <Button variant="ghost" onClick={() => router.push('/reports')} icon={<ArrowLeft className="w-4 h-4" />}>
          Back to Reports
        </Button>

        <ReportFilters
          startDate={startDate}
          endDate={endDate}
          onStartDateChange={setStartDate}
          onEndDateChange={setEndDate}
          onApply={fetchReport}
          loading={loading}
        />

        {loading && <PageLoader />}

        {report && !loading && (
          <Card>
            <CardHeader
              title="Profit & Loss Statement"
              subtitle={`${new Date(report.period.startDate).toLocaleDateString()} - ${new Date(report.period.endDate).toLocaleDateString()}`}
            />

            {/* Income Section */}
            <div className="mb-6">
              <h3 className="text-sm font-semibold text-accent-success mb-3 uppercase tracking-wide">Income</h3>
              <div className="bg-background-tertiary rounded-lg overflow-hidden">
                <table className="w-full">
                  <tbody>
                    {report.income.accounts.length === 0 ? (
                      <tr>
                        <td colSpan={2} className="px-4 py-3 text-sm text-foreground-muted">No income recorded</td>
                      </tr>
                    ) : (
                      report.income.accounts.map((account) => (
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
                    <tr className="bg-green-500/10">
                      <td className="px-4 py-3 text-sm font-semibold text-accent-success">Total Income</td>
                      <td className="px-4 py-3 text-sm font-semibold text-accent-success text-right">
                        {formatCurrency(report.income.total)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Expenses Section */}
            <div className="mb-6">
              <h3 className="text-sm font-semibold text-accent-danger mb-3 uppercase tracking-wide">Expenses</h3>
              <div className="bg-background-tertiary rounded-lg overflow-hidden">
                <table className="w-full">
                  <tbody>
                    {report.expenses.accounts.length === 0 ? (
                      <tr>
                        <td colSpan={2} className="px-4 py-3 text-sm text-foreground-muted">No expenses recorded</td>
                      </tr>
                    ) : (
                      report.expenses.accounts.map((account) => (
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
                    <tr className="bg-red-500/10">
                      <td className="px-4 py-3 text-sm font-semibold text-accent-danger">Total Expenses</td>
                      <td className="px-4 py-3 text-sm font-semibold text-accent-danger text-right">
                        {formatCurrency(report.expenses.total)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Net Income */}
            <div className="bg-background-tertiary rounded-lg p-4">
              <div className="flex justify-between items-center">
                <span className="text-lg font-semibold text-foreground-primary">Net Income</span>
                <span className={`text-2xl font-bold ${report.netIncome >= 0 ? 'text-accent-success' : 'text-accent-danger'}`}>
                  {formatCurrency(report.netIncome)}
                </span>
              </div>
            </div>
          </Card>
        )}
      </div>
    </Layout>
  );
}
