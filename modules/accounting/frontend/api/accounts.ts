import apiClient from './client';
import {
  Account,
  AccountFilters,
  CreateAccountInput,
  UpdateAccountInput,
} from '../types';

export async function getAccounts(filters?: AccountFilters): Promise<Account[]> {
  return apiClient.get<Account[]>('/accounts', {
    type: filters?.type,
    isActive: filters?.isActive?.toString(),
    search: filters?.search,
    parentId: filters?.parentId === null ? 'null' : filters?.parentId,
  });
}

export async function getAccountById(id: string): Promise<Account> {
  return apiClient.get<Account>(`/accounts/${id}`);
}

export async function createAccount(data: CreateAccountInput): Promise<Account> {
  return apiClient.post<Account>('/accounts', data);
}

export async function updateAccount(id: string, data: UpdateAccountInput): Promise<Account> {
  return apiClient.put<Account>(`/accounts/${id}`, data);
}

export async function deleteAccount(id: string): Promise<{ deleted: boolean }> {
  return apiClient.delete<{ deleted: boolean }>(`/accounts/${id}`);
}

export async function getAccountBalance(
  id: string,
  startDate?: string,
  endDate?: string
): Promise<{ balance: number }> {
  return apiClient.get<{ balance: number }>(`/accounts/${id}/balance`, {
    startDate,
    endDate,
  });
}
