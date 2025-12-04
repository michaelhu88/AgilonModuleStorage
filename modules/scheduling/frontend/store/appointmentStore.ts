import { create } from 'zustand';
import { Appointment, CreateAppointmentInput, UpdateAppointmentInput, AppointmentFilters, CalendarView } from '../types';
import * as appointmentApi from '../api/appointments';

interface AppointmentState {
  appointments: Appointment[];
  selectedAppointment: Appointment | null;
  isLoading: boolean;
  error: string | null;
  filters: AppointmentFilters;

  // Calendar state
  currentDate: Date;
  calendarView: CalendarView;

  // Actions
  fetchAppointments: (filters?: AppointmentFilters) => Promise<void>;
  fetchAppointmentById: (id: string) => Promise<void>;
  createAppointment: (data: CreateAppointmentInput) => Promise<Appointment>;
  updateAppointment: (id: string, data: UpdateAppointmentInput) => Promise<Appointment>;
  deleteAppointment: (id: string) => Promise<void>;

  // Status actions
  confirmAppointment: (id: string) => Promise<Appointment>;
  startAppointment: (id: string) => Promise<Appointment>;
  completeAppointment: (id: string) => Promise<Appointment>;
  cancelAppointment: (id: string) => Promise<Appointment>;
  markNoShow: (id: string) => Promise<Appointment>;

  // State management
  setFilters: (filters: Partial<AppointmentFilters>) => void;
  setCurrentDate: (date: Date) => void;
  setCalendarView: (view: CalendarView) => void;
  clearSelectedAppointment: () => void;
  clearError: () => void;
}

export const useAppointmentStore = create<AppointmentState>((set, get) => ({
  appointments: [],
  selectedAppointment: null,
  isLoading: false,
  error: null,
  filters: {},
  currentDate: new Date(),
  calendarView: 'week',

  fetchAppointments: async (filters) => {
    set({ isLoading: true, error: null });
    try {
      const appointments = await appointmentApi.getAppointments(filters || get().filters);
      set({ appointments, isLoading: false });
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
    }
  },

  fetchAppointmentById: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const appointment = await appointmentApi.getAppointmentById(id);
      set({ selectedAppointment: appointment, isLoading: false });
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
    }
  },

  createAppointment: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const appointment = await appointmentApi.createAppointment(data);
      set((state) => ({
        appointments: [...state.appointments, appointment].sort(
          (a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
        ),
        isLoading: false,
      }));
      return appointment;
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
      throw error;
    }
  },

  updateAppointment: async (id, data) => {
    set({ isLoading: true, error: null });
    try {
      const appointment = await appointmentApi.updateAppointment(id, data);
      set((state) => ({
        appointments: state.appointments
          .map((a) => (a.id === id ? appointment : a))
          .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()),
        selectedAppointment: state.selectedAppointment?.id === id ? appointment : state.selectedAppointment,
        isLoading: false,
      }));
      return appointment;
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
      throw error;
    }
  },

  deleteAppointment: async (id) => {
    set({ isLoading: true, error: null });
    try {
      await appointmentApi.deleteAppointment(id);
      set((state) => ({
        appointments: state.appointments.filter((a) => a.id !== id),
        selectedAppointment: state.selectedAppointment?.id === id ? null : state.selectedAppointment,
        isLoading: false,
      }));
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
      throw error;
    }
  },

  confirmAppointment: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const appointment = await appointmentApi.confirmAppointment(id);
      set((state) => ({
        appointments: state.appointments.map((a) => (a.id === id ? appointment : a)),
        selectedAppointment: state.selectedAppointment?.id === id ? appointment : state.selectedAppointment,
        isLoading: false,
      }));
      return appointment;
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
      throw error;
    }
  },

  startAppointment: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const appointment = await appointmentApi.startAppointment(id);
      set((state) => ({
        appointments: state.appointments.map((a) => (a.id === id ? appointment : a)),
        selectedAppointment: state.selectedAppointment?.id === id ? appointment : state.selectedAppointment,
        isLoading: false,
      }));
      return appointment;
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
      throw error;
    }
  },

  completeAppointment: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const appointment = await appointmentApi.completeAppointment(id);
      set((state) => ({
        appointments: state.appointments.map((a) => (a.id === id ? appointment : a)),
        selectedAppointment: state.selectedAppointment?.id === id ? appointment : state.selectedAppointment,
        isLoading: false,
      }));
      return appointment;
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
      throw error;
    }
  },

  cancelAppointment: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const appointment = await appointmentApi.cancelAppointment(id);
      set((state) => ({
        appointments: state.appointments.map((a) => (a.id === id ? appointment : a)),
        selectedAppointment: state.selectedAppointment?.id === id ? appointment : state.selectedAppointment,
        isLoading: false,
      }));
      return appointment;
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
      throw error;
    }
  },

  markNoShow: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const appointment = await appointmentApi.markNoShow(id);
      set((state) => ({
        appointments: state.appointments.map((a) => (a.id === id ? appointment : a)),
        selectedAppointment: state.selectedAppointment?.id === id ? appointment : state.selectedAppointment,
        isLoading: false,
      }));
      return appointment;
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
      throw error;
    }
  },

  setFilters: (filters) => {
    set((state) => ({ filters: { ...state.filters, ...filters } }));
  },

  setCurrentDate: (date) => {
    set({ currentDate: date });
  },

  setCalendarView: (view) => {
    set({ calendarView: view });
  },

  clearSelectedAppointment: () => {
    set({ selectedAppointment: null });
  },

  clearError: () => {
    set({ error: null });
  },
}));
