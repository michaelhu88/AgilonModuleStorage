import { create } from 'zustand';
import { PipelineStage, CreatePipelineStageInput, UpdatePipelineStageInput } from '../types';
import * as pipelineApi from '../api/pipeline';

interface PipelineState {
  stages: PipelineStage[];
  isLoading: boolean;
  error: string | null;

  fetchStages: () => Promise<void>;
  createStage: (data: CreatePipelineStageInput) => Promise<PipelineStage>;
  updateStage: (id: string, data: UpdatePipelineStageInput) => Promise<PipelineStage>;
  deleteStage: (id: string) => Promise<void>;
  clearError: () => void;
}

export const usePipelineStore = create<PipelineState>((set, get) => ({
  stages: [],
  isLoading: false,
  error: null,

  fetchStages: async () => {
    set({ isLoading: true, error: null });
    try {
      const stages = await pipelineApi.getPipelineStages();
      set({ stages, isLoading: false });
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
    }
  },

  createStage: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const stage = await pipelineApi.createPipelineStage(data);
      set((state) => ({
        stages: [...state.stages, stage].sort((a, b) => a.order - b.order),
        isLoading: false,
      }));
      return stage;
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
      throw error;
    }
  },

  updateStage: async (id, data) => {
    set({ isLoading: true, error: null });
    try {
      const stage = await pipelineApi.updatePipelineStage(id, data);
      set((state) => ({
        stages: state.stages.map((s) => (s.id === id ? stage : s)).sort((a, b) => a.order - b.order),
        isLoading: false,
      }));
      return stage;
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
      throw error;
    }
  },

  deleteStage: async (id) => {
    set({ isLoading: true, error: null });
    try {
      await pipelineApi.deletePipelineStage(id);
      set((state) => ({
        stages: state.stages.filter((s) => s.id !== id),
        isLoading: false,
      }));
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
      throw error;
    }
  },

  clearError: () => {
    set({ error: null });
  },
}));
