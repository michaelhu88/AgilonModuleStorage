import apiClient from './client';
import {
  Transaction,
  TransactionFilters,
  CreateTransactionInput,
  UpdateTransactionInput,
} from '../types';

export async function getTransactions(filters?: TransactionFilters): Promise<Transaction[]> {
  return apiClient.get<Transaction[]>('/transactions', {
    status: filters?.status,
    startDate: filters?.startDate,
    endDate: filters?.endDate,
    search: filters?.search,
    accountId: filters?.accountId,
  });
}

export async function getTransactionById(id: string): Promise<Transaction> {
  return apiClient.get<Transaction>(`/transactions/${id}`);
}

export async function createTransaction(data: CreateTransactionInput): Promise<Transaction> {
  return apiClient.post<Transaction>('/transactions', data);
}

export async function updateTransaction(id: string, data: UpdateTransactionInput): Promise<Transaction> {
  return apiClient.put<Transaction>(`/transactions/${id}`, data);
}

export async function deleteTransaction(id: string): Promise<{ deleted: boolean }> {
  return apiClient.delete<{ deleted: boolean }>(`/transactions/${id}`);
}

export async function postTransaction(id: string): Promise<Transaction> {
  return apiClient.post<Transaction>(`/transactions/${id}/post`);
}

export async function voidTransaction(id: string): Promise<{
  voidedTransaction?: Transaction;
  reversingTransaction?: Transaction;
  deleted?: boolean;
}> {
  return apiClient.post(`/transactions/${id}/void`);
}
