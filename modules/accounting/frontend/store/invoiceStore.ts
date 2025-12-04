import { create } from 'zustand';
import { Invoice, InvoiceFilters, CreateInvoiceInput, UpdateInvoiceInput } from '../types';
import * as invoiceApi from '../api/invoices';

interface InvoiceState {
  invoices: Invoice[];
  selectedInvoice: Invoice | null;
  isLoading: boolean;
  error: string | null;
  filters: InvoiceFilters;

  fetchInvoices: (filters?: InvoiceFilters) => Promise<void>;
  fetchInvoiceById: (id: string) => Promise<void>;
  createInvoice: (data: CreateInvoiceInput) => Promise<Invoice>;
  updateInvoice: (id: string, data: UpdateInvoiceInput) => Promise<Invoice>;
  sendInvoice: (id: string) => Promise<void>;
  cancelInvoice: (id: string) => Promise<void>;
  deleteInvoice: (id: string) => Promise<void>;
  setFilters: (filters: Partial<InvoiceFilters>) => void;
  clearSelectedInvoice: () => void;
  clearError: () => void;
}

export const useInvoiceStore = create<InvoiceState>((set, get) => ({
  invoices: [],
  selectedInvoice: null,
  isLoading: false,
  error: null,
  filters: {},

  fetchInvoices: async (filters) => {
    set({ isLoading: true, error: null });
    try {
      const invoices = await invoiceApi.getInvoices(filters || get().filters);
      set({ invoices, isLoading: false });
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
    }
  },

  fetchInvoiceById: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const invoice = await invoiceApi.getInvoiceById(id);
      set({ selectedInvoice: invoice, isLoading: false });
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
    }
  },

  createInvoice: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const invoice = await invoiceApi.createInvoice(data);
      set((state) => ({
        invoices: [invoice, ...state.invoices],
        isLoading: false,
      }));
      return invoice;
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
      throw error;
    }
  },

  updateInvoice: async (id, data) => {
    set({ isLoading: true, error: null });
    try {
      const invoice = await invoiceApi.updateInvoice(id, data);
      set((state) => ({
        invoices: state.invoices.map((i) => (i.id === id ? invoice! : i)),
        selectedInvoice: state.selectedInvoice?.id === id ? invoice : state.selectedInvoice,
        isLoading: false,
      }));
      return invoice!;
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
      throw error;
    }
  },

  sendInvoice: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const invoice = await invoiceApi.sendInvoice(id);
      set((state) => ({
        invoices: state.invoices.map((i) => (i.id === id ? invoice : i)),
        selectedInvoice: state.selectedInvoice?.id === id ? invoice : state.selectedInvoice,
        isLoading: false,
      }));
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
      throw error;
    }
  },

  cancelInvoice: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const invoice = await invoiceApi.cancelInvoice(id);
      set((state) => ({
        invoices: state.invoices.map((i) => (i.id === id ? invoice : i)),
        selectedInvoice: state.selectedInvoice?.id === id ? invoice : state.selectedInvoice,
        isLoading: false,
      }));
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
      throw error;
    }
  },

  deleteInvoice: async (id) => {
    set({ isLoading: true, error: null });
    try {
      await invoiceApi.deleteInvoice(id);
      set((state) => ({
        invoices: state.invoices.filter((i) => i.id !== id),
        selectedInvoice: state.selectedInvoice?.id === id ? null : state.selectedInvoice,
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

  clearSelectedInvoice: () => {
    set({ selectedInvoice: null });
  },

  clearError: () => {
    set({ error: null });
  },
}));
