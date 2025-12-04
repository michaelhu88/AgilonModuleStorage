import { create } from 'zustand';
import { Deal, CreateDealInput, UpdateDealInput, DealFilters, DealsSummary, PipelineStage } from '../types';
import * as dealApi from '../api/deals';

interface DealState {
  deals: Deal[];
  dealsByStage: PipelineStage[];
  summary: DealsSummary | null;
  selectedDeal: Deal | null;
  isLoading: boolean;
  error: string | null;
  filters: DealFilters;

  fetchDeals: (filters?: DealFilters) => Promise<void>;
  fetchDealsByStage: () => Promise<void>;
  fetchDealsSummary: () => Promise<void>;
  fetchDealById: (id: string) => Promise<void>;
  createDeal: (data: CreateDealInput) => Promise<Deal>;
  updateDeal: (id: string, data: UpdateDealInput) => Promise<Deal>;
  moveDealToStage: (id: string, stageId: string) => Promise<Deal>;
  deleteDeal: (id: string) => Promise<void>;
  setFilters: (filters: Partial<DealFilters>) => void;
  clearSelectedDeal: () => void;
  clearError: () => void;
}

export const useDealStore = create<DealState>((set, get) => ({
  deals: [],
  dealsByStage: [],
  summary: null,
  selectedDeal: null,
  isLoading: false,
  error: null,
  filters: {},

  fetchDeals: async (filters) => {
    set({ isLoading: true, error: null });
    try {
      const deals = await dealApi.getDeals(filters || get().filters);
      set({ deals, isLoading: false });
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
    }
  },

  fetchDealsByStage: async () => {
    set({ isLoading: true, error: null });
    try {
      const dealsByStage = await dealApi.getDealsByStage();
      set({ dealsByStage, isLoading: false });
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
    }
  },

  fetchDealsSummary: async () => {
    set({ isLoading: true, error: null });
    try {
      const summary = await dealApi.getDealsSummary();
      set({ summary, isLoading: false });
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
    }
  },

  fetchDealById: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const deal = await dealApi.getDealById(id);
      set({ selectedDeal: deal, isLoading: false });
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
    }
  },

  createDeal: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const deal = await dealApi.createDeal(data);
      set((state) => ({
        deals: [deal, ...state.deals],
        isLoading: false,
      }));
      return deal;
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
      throw error;
    }
  },

  updateDeal: async (id, data) => {
    set({ isLoading: true, error: null });
    try {
      const deal = await dealApi.updateDeal(id, data);
      set((state) => ({
        deals: state.deals.map((d) => (d.id === id ? deal : d)),
        selectedDeal: state.selectedDeal?.id === id ? deal : state.selectedDeal,
        isLoading: false,
      }));
      return deal;
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
      throw error;
    }
  },

  moveDealToStage: async (id, stageId) => {
    set({ isLoading: true, error: null });
    try {
      const deal = await dealApi.moveDealToStage(id, stageId);
      set((state) => ({
        deals: state.deals.map((d) => (d.id === id ? deal : d)),
        selectedDeal: state.selectedDeal?.id === id ? deal : state.selectedDeal,
        isLoading: false,
      }));
      return deal;
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
      throw error;
    }
  },

  deleteDeal: async (id) => {
    set({ isLoading: true, error: null });
    try {
      await dealApi.deleteDeal(id);
      set((state) => ({
        deals: state.deals.filter((d) => d.id !== id),
        selectedDeal: state.selectedDeal?.id === id ? null : state.selectedDeal,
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

  clearSelectedDeal: () => {
    set({ selectedDeal: null });
  },

  clearError: () => {
    set({ error: null });
  },
}));
