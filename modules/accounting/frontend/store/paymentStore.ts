import { create } from 'zustand';
import { Payment, PaymentFilters, CreatePaymentInput } from '../types';
import * as paymentApi from '../api/payments';

interface PaymentState {
  payments: Payment[];
  isLoading: boolean;
  error: string | null;
  filters: PaymentFilters;

  fetchPayments: (filters?: PaymentFilters) => Promise<void>;
  createPayment: (data: CreatePaymentInput) => Promise<Payment>;
  setFilters: (filters: Partial<PaymentFilters>) => void;
  clearError: () => void;
}

export const usePaymentStore = create<PaymentState>((set, get) => ({
  payments: [],
  isLoading: false,
  error: null,
  filters: {},

  fetchPayments: async (filters) => {
    set({ isLoading: true, error: null });
    try {
      const payments = await paymentApi.getPayments(filters || get().filters);
      set({ payments, isLoading: false });
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
    }
  },

  createPayment: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const payment = await paymentApi.createPayment(data);
      set((state) => ({
        payments: [payment, ...state.payments],
        isLoading: false,
      }));
      return payment;
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
      throw error;
    }
  },

  setFilters: (filters) => {
    set((state) => ({ filters: { ...state.filters, ...filters } }));
  },

  clearError: () => {
    set({ error: null });
  },
}));
