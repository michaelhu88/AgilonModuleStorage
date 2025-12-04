import { apiClient } from './client';
import { PipelineStage, CreatePipelineStageInput, UpdatePipelineStageInput } from '../types';

export async function getPipelineStages(): Promise<PipelineStage[]> {
  return apiClient.get<PipelineStage[]>('/pipeline');
}

export async function getPipelineStageById(id: string): Promise<PipelineStage> {
  return apiClient.get<PipelineStage>(`/pipeline/${id}`);
}

export async function createPipelineStage(data: CreatePipelineStageInput): Promise<PipelineStage> {
  return apiClient.post<PipelineStage>('/pipeline', data);
}

export async function updatePipelineStage(id: string, data: UpdatePipelineStageInput): Promise<PipelineStage> {
  return apiClient.put<PipelineStage>(`/pipeline/${id}`, data);
}

export async function deletePipelineStage(id: string): Promise<{ deleted: boolean }> {
  return apiClient.delete<{ deleted: boolean }>(`/pipeline/${id}`);
}
