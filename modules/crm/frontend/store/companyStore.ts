import { create } from 'zustand';
import { Company, CreateCompanyInput, UpdateCompanyInput, CompanyFilters } from '../types';
import * as companyApi from '../api/companies';

interface CompanyState {
  companies: Company[];
  selectedCompany: Company | null;
  isLoading: boolean;
  error: string | null;
  filters: CompanyFilters;

  fetchCompanies: (filters?: CompanyFilters) => Promise<void>;
  fetchCompanyById: (id: string) => Promise<void>;
  createCompany: (data: CreateCompanyInput) => Promise<Company>;
  updateCompany: (id: string, data: UpdateCompanyInput) => Promise<Company>;
  deleteCompany: (id: string) => Promise<void>;
  setFilters: (filters: Partial<CompanyFilters>) => void;
  clearSelectedCompany: () => void;
  clearError: () => void;
}

export const useCompanyStore = create<CompanyState>((set, get) => ({
  companies: [],
  selectedCompany: null,
  isLoading: false,
  error: null,
  filters: {},

  fetchCompanies: async (filters) => {
    set({ isLoading: true, error: null });
    try {
      const companies = await companyApi.getCompanies(filters || get().filters);
      set({ companies, isLoading: false });
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
    }
  },

  fetchCompanyById: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const company = await companyApi.getCompanyById(id);
      set({ selectedCompany: company, isLoading: false });
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
    }
  },

  createCompany: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const company = await companyApi.createCompany(data);
      set((state) => ({
        companies: [company, ...state.companies],
        isLoading: false,
      }));
      return company;
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
      throw error;
    }
  },

  updateCompany: async (id, data) => {
    set({ isLoading: true, error: null });
    try {
      const company = await companyApi.updateCompany(id, data);
      set((state) => ({
        companies: state.companies.map((c) => (c.id === id ? company : c)),
        selectedCompany: state.selectedCompany?.id === id ? company : state.selectedCompany,
        isLoading: false,
      }));
      return company;
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
      throw error;
    }
  },

  deleteCompany: async (id) => {
    set({ isLoading: true, error: null });
    try {
      await companyApi.deleteCompany(id);
      set((state) => ({
        companies: state.companies.filter((c) => c.id !== id),
        selectedCompany: state.selectedCompany?.id === id ? null : state.selectedCompany,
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

  clearSelectedCompany: () => {
    set({ selectedCompany: null });
  },

  clearError: () => {
    set({ error: null });
  },
}));
