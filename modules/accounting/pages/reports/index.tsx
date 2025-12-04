import React from 'react';
import { useRouter } from 'next/router';
import Layout from '../../frontend/components/layout/Layout';
import { Card } from '../../frontend/components/common';
import { BarChart3, FileText, Scale, List } from 'lucide-react';

const reports = [
  {
    title: 'Profit & Loss',
    description: 'View income, expenses, and net income for a period',
    icon: BarChart3,
    path: '/reports/profit-loss',
    color: 'text-accent-success',
  },
  {
    title: 'Balance Sheet',
    description: 'View assets, liabilities, and equity as of a date',
    icon: Scale,
    path: '/reports/balance-sheet',
    color: 'text-accent-primary',
  },
  {
    title: 'Trial Balance',
    description: 'View account balances and verify debits equal credits',
    icon: List,
    path: '/reports/trial-balance',
    color: 'text-accent-warning',
  },
];

export default function ReportsPage() {
  const router = useRouter();

  return (
    <Layout title="Reports">
      <div className="space-y-6">
        <p className="text-foreground-secondary">
          Select a report to view financial data and insights.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {reports.map((report) => {
            const Icon = report.icon;
            return (
              <Card
                key={report.path}
                className="cursor-pointer hover:border-accent-primary transition-colors"
                onClick={() => router.push(report.path)}
              >
                <div className="flex items-start">
                  <div className={`p-3 bg-background-tertiary rounded-lg mr-4 ${report.color}`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-medium text-foreground-primary">{report.title}</h3>
                    <p className="text-sm text-foreground-muted mt-1">{report.description}</p>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </Layout>
  );
}
