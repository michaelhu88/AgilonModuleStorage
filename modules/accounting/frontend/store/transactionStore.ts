import { create } from 'zustand';
import { Transaction, TransactionFilters, CreateTransactionInput, UpdateTransactionInput } from '../types';
import * as transactionApi from '../api/transactions';

interface TransactionState {
  transactions: Transaction[];
  selectedTransaction: Transaction | null;
  isLoading: boolean;
  error: string | null;
  filters: TransactionFilters;

  fetchTransactions: (filters?: TransactionFilters) => Promise<void>;
  fetchTransactionById: (id: string) => Promise<void>;
  createTransaction: (data: CreateTransactionInput) => Promise<Transaction>;
  updateTransaction: (id: string, data: UpdateTransactionInput) => Promise<Transaction>;
  postTransaction: (id: string) => Promise<void>;
  voidTransaction: (id: string) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
  setFilters: (filters: Partial<TransactionFilters>) => void;
  clearSelectedTransaction: () => void;
  clearError: () => void;
}

export const useTransactionStore = create<TransactionState>((set, get) => ({
  transactions: [],
  selectedTransaction: null,
  isLoading: false,
  error: null,
  filters: {},

  fetchTransactions: async (filters) => {
    set({ isLoading: true, error: null });
    try {
      const transactions = await transactionApi.getTransactions(filters || get().filters);
      set({ transactions, isLoading: false });
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
    }
  },

  fetchTransactionById: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const transaction = await transactionApi.getTransactionById(id);
      set({ selectedTransaction: transaction, isLoading: false });
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
    }
  },

  createTransaction: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const transaction = await transactionApi.createTransaction(data);
      set((state) => ({
        transactions: [transaction, ...state.transactions],
        isLoading: false,
      }));
      return transaction;
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
      throw error;
    }
  },

  updateTransaction: async (id, data) => {
    set({ isLoading: true, error: null });
    try {
      const transaction = await transactionApi.updateTransaction(id, data);
      set((state) => ({
        transactions: state.transactions.map((t) => (t.id === id ? transaction! : t)),
        selectedTransaction: state.selectedTransaction?.id === id ? transaction : state.selectedTransaction,
        isLoading: false,
      }));
      return transaction!;
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
      throw error;
    }
  },

  postTransaction: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const transaction = await transactionApi.postTransaction(id);
      set((state) => ({
        transactions: state.transactions.map((t) => (t.id === id ? transaction : t)),
        selectedTransaction: state.selectedTransaction?.id === id ? transaction : state.selectedTransaction,
        isLoading: false,
      }));
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
      throw error;
    }
  },

  voidTransaction: async (id) => {
    set({ isLoading: true, error: null });
    try {
      await transactionApi.voidTransaction(id);
      await get().fetchTransactions();
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
      throw error;
    }
  },

  deleteTransaction: async (id) => {
    set({ isLoading: true, error: null });
    try {
      await transactionApi.deleteTransaction(id);
      set((state) => ({
        transactions: state.transactions.filter((t) => t.id !== id),
        selectedTransaction: state.selectedTransaction?.id === id ? null : state.selectedTransaction,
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

  clearSelectedTransaction: () => {
    set({ selectedTransaction: null });
  },

  clearError: () => {
    set({ error: null });
  },
}));
