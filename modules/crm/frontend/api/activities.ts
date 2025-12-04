import { apiClient } from './client';
import { Activity, CreateActivityInput, UpdateActivityInput, ActivityFilters } from '../types';

export async function getActivities(filters?: ActivityFilters): Promise<Activity[]> {
  return apiClient.get<Activity[]>('/activities', {
    type: filters?.type,
    contactId: filters?.contactId,
    companyId: filters?.companyId,
    dealId: filters?.dealId,
    status: filters?.status,
  });
}

export async function getRecentActivities(limit?: number): Promise<Activity[]> {
  return apiClient.get<Activity[]>('/activities', {
    view: 'recent',
    limit: limit?.toString(),
  });
}

export async function getUpcomingTasks(limit?: number): Promise<Activity[]> {
  return apiClient.get<Activity[]>('/activities', {
    view: 'upcoming-tasks',
    limit: limit?.toString(),
  });
}

export async function getOverdueTasks(): Promise<Activity[]> {
  return apiClient.get<Activity[]>('/activities', { view: 'overdue-tasks' });
}

export async function getActivityById(id: string): Promise<Activity> {
  return apiClient.get<Activity>(`/activities/${id}`);
}

export async function createActivity(data: CreateActivityInput): Promise<Activity> {
  return apiClient.post<Activity>('/activities', data);
}

export async function updateActivity(id: string, data: UpdateActivityInput): Promise<Activity> {
  return apiClient.put<Activity>(`/activities/${id}`, data);
}

export async function completeTask(id: string): Promise<Activity> {
  return apiClient.post<Activity>(`/activities/${id}?action=complete`);
}

export async function deleteActivity(id: string): Promise<{ deleted: boolean }> {
  return apiClient.delete<{ deleted: boolean }>(`/activities/${id}`);
}
