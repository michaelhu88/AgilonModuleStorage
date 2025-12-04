import { apiClient } from './client';
import { Deal, CreateDealInput, UpdateDealInput, DealFilters, DealsSummary, PipelineStage } from '../types';

export async function getDeals(filters?: DealFilters): Promise<Deal[]> {
  return apiClient.get<Deal[]>('/deals', {
    stageId: filters?.stageId,
    companyId: filters?.companyId,
    contactId: filters?.contactId,
    ownerId: filters?.ownerId,
    search: filters?.search,
    isOpen: filters?.isOpen?.toString(),
  });
}

export async function getDealsByStage(): Promise<PipelineStage[]> {
  return apiClient.get<PipelineStage[]>('/deals', { view: 'pipeline' });
}

export async function getDealsSummary(): Promise<DealsSummary> {
  return apiClient.get<DealsSummary>('/deals', { view: 'summary' });
}

export async function getDealById(id: string): Promise<Deal> {
  return apiClient.get<Deal>(`/deals/${id}`);
}

export async function createDeal(data: CreateDealInput): Promise<Deal> {
  return apiClient.post<Deal>('/deals', data);
}

export async function updateDeal(id: string, data: UpdateDealInput): Promise<Deal> {
  return apiClient.put<Deal>(`/deals/${id}`, data);
}

export async function moveDealToStage(id: string, stageId: string): Promise<Deal> {
  return apiClient.post<Deal>(`/deals/${id}/move`, { stageId });
}

export async function deleteDeal(id: string): Promise<{ deleted: boolean }> {
  return apiClient.delete<{ deleted: boolean }>(`/deals/${id}`);
}
