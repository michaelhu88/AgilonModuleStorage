import apiClient from './client';
import {
  ProfitLossReport,
  BalanceSheetReport,
  TrialBalance,
  DashboardSummary,
} from '../types';

export async function getDashboardSummary(): Promise<DashboardSummary> {
  return apiClient.get<DashboardSummary>('/reports/dashboard');
}

export async function getProfitAndLoss(startDate: string, endDate: string): Promise<ProfitLossReport> {
  return apiClient.get<ProfitLossReport>('/reports/profit-loss', {
    startDate,
    endDate,
  });
}

export async function getBalanceSheet(asOfDate?: string): Promise<BalanceSheetReport> {
  return apiClient.get<BalanceSheetReport>('/reports/balance-sheet', {
    asOfDate,
  });
}

export async function getTrialBalance(asOfDate?: string): Promise<TrialBalance> {
  return apiClient.get<TrialBalance>('/reports/trial-balance', {
    asOfDate,
  });
}

export async function getAccountLedger(
  accountId: string,
  startDate?: string,
  endDate?: string
): Promise<{
  account: {
    id: string;
    code: string;
    name: string;
    type: string;
    normalBalance: string;
  };
  entries: {
    id: string;
    date: string;
    transactionNumber: string;
    description: string;
    debit: number;
    credit: number;
    balance: number;
  }[];
  openingBalance: number;
  closingBalance: number;
}> {
  return apiClient.get('/reports/account-ledger', {
    accountId,
    startDate,
    endDate,
  });
}
