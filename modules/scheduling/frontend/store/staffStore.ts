import { create } from 'zustand';
import { Staff, CreateStaffInput, UpdateStaffInput, StaffFilters } from '../types';
import * as staffApi from '../api/staff';

interface StaffState {
  staff: Staff[];
  selectedStaff: Staff | null;
  isLoading: boolean;
  error: string | null;
  filters: StaffFilters;

  fetchStaff: (filters?: StaffFilters) => Promise<void>;
  fetchStaffById: (id: string) => Promise<void>;
  createStaff: (data: CreateStaffInput) => Promise<Staff>;
  updateStaff: (id: string, data: UpdateStaffInput) => Promise<Staff>;
  deleteStaff: (id: string) => Promise<void>;
  setFilters: (filters: Partial<StaffFilters>) => void;
  clearSelectedStaff: () => void;
  clearError: () => void;
}

export const useStaffStore = create<StaffState>((set, get) => ({
  staff: [],
  selectedStaff: null,
  isLoading: false,
  error: null,
  filters: { isActive: true },

  fetchStaff: async (filters) => {
    set({ isLoading: true, error: null });
    try {
      const staff = await staffApi.getStaff(filters || get().filters);
      set({ staff, isLoading: false });
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
    }
  },

  fetchStaffById: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const staff = await staffApi.getStaffById(id);
      set({ selectedStaff: staff, isLoading: false });
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
    }
  },

  createStaff: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const staff = await staffApi.createStaff(data);
      set((state) => ({
        staff: [staff, ...state.staff],
        isLoading: false,
      }));
      return staff;
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
      throw error;
    }
  },

  updateStaff: async (id, data) => {
    set({ isLoading: true, error: null });
    try {
      const staff = await staffApi.updateStaff(id, data);
      set((state) => ({
        staff: state.staff.map((s) => (s.id === id ? staff : s)),
        selectedStaff: state.selectedStaff?.id === id ? staff : state.selectedStaff,
        isLoading: false,
      }));
      return staff;
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
      throw error;
    }
  },

  deleteStaff: async (id) => {
    set({ isLoading: true, error: null });
    try {
      await staffApi.deleteStaff(id);
      set((state) => ({
        staff: state.staff.filter((s) => s.id !== id),
        selectedStaff: state.selectedStaff?.id === id ? null : state.selectedStaff,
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

  clearSelectedStaff: () => {
    set({ selectedStaff: null });
  },

  clearError: () => {
    set({ error: null });
  },
}));
