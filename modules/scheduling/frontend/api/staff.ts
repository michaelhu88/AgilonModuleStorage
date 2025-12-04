import apiClient from './client';
import { Staff, StaffSummary, CreateStaffInput, UpdateStaffInput, StaffFilters } from '../types';

export async function getStaff(filters?: StaffFilters): Promise<Staff[]> {
  return apiClient.get<Staff[]>('/staff', {
    isActive: filters?.isActive?.toString(),
    search: filters?.search,
  });
}

export async function getStaffById(id: string): Promise<Staff> {
  return apiClient.get<Staff>(`/staff/${id}`);
}

export async function createStaff(data: CreateStaffInput): Promise<Staff> {
  return apiClient.post<Staff>('/staff', data);
}

export async function updateStaff(id: string, data: UpdateStaffInput): Promise<Staff> {
  return apiClient.put<Staff>(`/staff/${id}`, data);
}

export async function deleteStaff(id: string): Promise<{ deleted: boolean }> {
  return apiClient.delete<{ deleted: boolean }>(`/staff/${id}`);
}

export async function getActiveStaff(): Promise<StaffSummary[]> {
  const staff = await apiClient.get<Staff[]>('/staff', { isActive: 'true' });
  return staff.map(({ id, name, color, role }) => ({ id, name, color, role }));
}
