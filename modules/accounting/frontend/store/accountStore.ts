import { create } from 'zustand';
import { Account, AccountFilters, CreateAccountInput, UpdateAccountInput } from '../types';
import * as accountApi from '../api/accounts';

interface AccountState {
  accounts: Account[];
  selectedAccount: Account | null;
  isLoading: boolean;
  error: string | null;
  filters: AccountFilters;

  fetchAccounts: (filters?: AccountFilters) => Promise<void>;
  fetchAccountById: (id: string) => Promise<void>;
  createAccount: (data: CreateAccountInput) => Promise<Account>;
  updateAccount: (id: string, data: UpdateAccountInput) => Promise<Account>;
  deleteAccount: (id: string) => Promise<void>;
  setFilters: (filters: Partial<AccountFilters>) => void;
  clearSelectedAccount: () => void;
  clearError: () => void;
}

export const useAccountStore = create<AccountState>((set, get) => ({
  accounts: [],
  selectedAccount: null,
  isLoading: false,
  error: null,
  filters: {},

  fetchAccounts: async (filters) => {
    set({ isLoading: true, error: null });
    try {
      const accounts = await accountApi.getAccounts(filters || get().filters);
      set({ accounts, isLoading: false });
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
    }
  },

  fetchAccountById: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const account = await accountApi.getAccountById(id);
      set({ selectedAccount: account, isLoading: false });
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
    }
  },

  createAccount: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const account = await accountApi.createAccount(data);
      set((state) => ({
        accounts: [...state.accounts, account],
        isLoading: false,
      }));
      return account;
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
      throw error;
    }
  },

  updateAccount: async (id, data) => {
    set({ isLoading: true, error: null });
    try {
      const account = await accountApi.updateAccount(id, data);
      set((state) => ({
        accounts: state.accounts.map((a) => (a.id === id ? account : a)),
        selectedAccount: state.selectedAccount?.id === id ? account : state.selectedAccount,
        isLoading: false,
      }));
      return account;
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
      throw error;
    }
  },

  deleteAccount: async (id) => {
    set({ isLoading: true, error: null });
    try {
      await accountApi.deleteAccount(id);
      set((state) => ({
        accounts: state.accounts.filter((a) => a.id !== id),
        selectedAccount: state.selectedAccount?.id === id ? null : state.selectedAccount,
        isLoading: false,
      }));
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
      throw error;
    }
  },

  setFilters: (filters) => {
    set((state) => ({ filters: { ...state.filters, ...filters } }));
  },

  clearSelectedAccount: () => {
    set({ selectedAccount: null });
  },

  clearError: () => {
    set({ error: null });
  },
}));
