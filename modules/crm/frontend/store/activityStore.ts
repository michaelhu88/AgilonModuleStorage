import { create } from 'zustand';
import { Activity, CreateActivityInput, UpdateActivityInput, ActivityFilters } from '../types';
import * as activityApi from '../api/activities';

interface ActivityState {
  activities: Activity[];
  recentActivities: Activity[];
  upcomingTasks: Activity[];
  overdueTasks: Activity[];
  selectedActivity: Activity | null;
  isLoading: boolean;
  error: string | null;
  filters: ActivityFilters;

  fetchActivities: (filters?: ActivityFilters) => Promise<void>;
  fetchRecentActivities: (limit?: number) => Promise<void>;
  fetchUpcomingTasks: (limit?: number) => Promise<void>;
  fetchOverdueTasks: () => Promise<void>;
  fetchActivityById: (id: string) => Promise<void>;
  createActivity: (data: CreateActivityInput) => Promise<Activity>;
  updateActivity: (id: string, data: UpdateActivityInput) => Promise<Activity>;
  completeTask: (id: string) => Promise<Activity>;
  deleteActivity: (id: string) => Promise<void>;
  setFilters: (filters: Partial<ActivityFilters>) => void;
  clearSelectedActivity: () => void;
  clearError: () => void;
}

export const useActivityStore = create<ActivityState>((set, get) => ({
  activities: [],
  recentActivities: [],
  upcomingTasks: [],
  overdueTasks: [],
  selectedActivity: null,
  isLoading: false,
  error: null,
  filters: {},

  fetchActivities: async (filters) => {
    set({ isLoading: true, error: null });
    try {
      const activities = await activityApi.getActivities(filters || get().filters);
      set({ activities, isLoading: false });
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
    }
  },

  fetchRecentActivities: async (limit) => {
    set({ isLoading: true, error: null });
    try {
      const recentActivities = await activityApi.getRecentActivities(limit);
      set({ recentActivities, isLoading: false });
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
    }
  },

  fetchUpcomingTasks: async (limit) => {
    set({ isLoading: true, error: null });
    try {
      const upcomingTasks = await activityApi.getUpcomingTasks(limit);
      set({ upcomingTasks, isLoading: false });
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
    }
  },

  fetchOverdueTasks: async () => {
    set({ isLoading: true, error: null });
    try {
      const overdueTasks = await activityApi.getOverdueTasks();
      set({ overdueTasks, isLoading: false });
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
    }
  },

  fetchActivityById: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const activity = await activityApi.getActivityById(id);
      set({ selectedActivity: activity, isLoading: false });
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
    }
  },

  createActivity: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const activity = await activityApi.createActivity(data);
      set((state) => ({
        activities: [activity, ...state.activities],
        recentActivities: [activity, ...state.recentActivities.slice(0, 9)],
        isLoading: false,
      }));
      return activity;
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
      throw error;
    }
  },

  updateActivity: async (id, data) => {
    set({ isLoading: true, error: null });
    try {
      const activity = await activityApi.updateActivity(id, data);
      set((state) => ({
        activities: state.activities.map((a) => (a.id === id ? activity : a)),
        recentActivities: state.recentActivities.map((a) => (a.id === id ? activity : a)),
        selectedActivity: state.selectedActivity?.id === id ? activity : state.selectedActivity,
        isLoading: false,
      }));
      return activity;
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
      throw error;
    }
  },

  completeTask: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const activity = await activityApi.completeTask(id);
      set((state) => ({
        activities: state.activities.map((a) => (a.id === id ? activity : a)),
        upcomingTasks: state.upcomingTasks.filter((a) => a.id !== id),
        overdueTasks: state.overdueTasks.filter((a) => a.id !== id),
        selectedActivity: state.selectedActivity?.id === id ? activity : state.selectedActivity,
        isLoading: false,
      }));
      return activity;
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
      throw error;
    }
  },

  deleteActivity: async (id) => {
    set({ isLoading: true, error: null });
    try {
      await activityApi.deleteActivity(id);
      set((state) => ({
        activities: state.activities.filter((a) => a.id !== id),
        recentActivities: state.recentActivities.filter((a) => a.id !== id),
        upcomingTasks: state.upcomingTasks.filter((a) => a.id !== id),
        overdueTasks: state.overdueTasks.filter((a) => a.id !== id),
        selectedActivity: state.selectedActivity?.id === id ? null : state.selectedActivity,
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

  clearSelectedActivity: () => {
    set({ selectedActivity: null });
  },

  clearError: () => {
    set({ error: null });
  },
}));
