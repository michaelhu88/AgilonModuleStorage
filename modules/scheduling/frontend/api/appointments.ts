import apiClient from './client';
import { Appointment, CreateAppointmentInput, UpdateAppointmentInput, AppointmentFilters, TodaysSummary } from '../types';

export async function getAppointments(filters?: AppointmentFilters): Promise<Appointment[]> {
  const params: Record<string, string | undefined> = {};

  if (filters?.startDate) {
    params.startDate = typeof filters.startDate === 'string'
      ? filters.startDate
      : filters.startDate.toISOString();
  }
  if (filters?.endDate) {
    params.endDate = typeof filters.endDate === 'string'
      ? filters.endDate
      : filters.endDate.toISOString();
  }
  if (filters?.staffId) params.staffId = filters.staffId;
  if (filters?.customerId) params.customerId = filters.customerId;
  if (filters?.status) params.status = filters.status;
  if (filters?.search) params.search = filters.search;

  return apiClient.get<Appointment[]>('/appointments', params);
}

export async function getAppointmentById(id: string): Promise<Appointment> {
  return apiClient.get<Appointment>(`/appointments/${id}`);
}

export async function createAppointment(data: CreateAppointmentInput): Promise<Appointment> {
  const payload = {
    ...data,
    startTime: typeof data.startTime === 'string' ? data.startTime : data.startTime.toISOString(),
    endTime: typeof data.endTime === 'string' ? data.endTime : data.endTime.toISOString(),
  };
  return apiClient.post<Appointment>('/appointments', payload);
}

export async function updateAppointment(id: string, data: UpdateAppointmentInput): Promise<Appointment> {
  const payload: Record<string, unknown> = { ...data };
  if (data.startTime) {
    payload.startTime = typeof data.startTime === 'string' ? data.startTime : data.startTime.toISOString();
  }
  if (data.endTime) {
    payload.endTime = typeof data.endTime === 'string' ? data.endTime : data.endTime.toISOString();
  }
  return apiClient.put<Appointment>(`/appointments/${id}`, payload);
}

export async function deleteAppointment(id: string): Promise<{ deleted: boolean }> {
  return apiClient.delete<{ deleted: boolean }>(`/appointments/${id}`);
}

// Status action endpoints
export async function confirmAppointment(id: string): Promise<Appointment> {
  return apiClient.post<Appointment>(`/appointments/${id}/confirm`);
}

export async function startAppointment(id: string): Promise<Appointment> {
  return apiClient.post<Appointment>(`/appointments/${id}/start`);
}

export async function completeAppointment(id: string): Promise<Appointment> {
  return apiClient.post<Appointment>(`/appointments/${id}/complete`);
}

export async function cancelAppointment(id: string): Promise<Appointment> {
  return apiClient.post<Appointment>(`/appointments/${id}/cancel`);
}

export async function markNoShow(id: string): Promise<Appointment> {
  return apiClient.post<Appointment>(`/appointments/${id}/no-show`);
}

// Helper to get appointments for a date range (useful for calendar views)
export async function getAppointmentsForDateRange(
  startDate: Date,
  endDate: Date,
  staffId?: string
): Promise<Appointment[]> {
  return getAppointments({
    startDate,
    endDate,
    staffId,
  });
}

// Get today's appointments
export async function getTodaysAppointments(): Promise<Appointment[]> {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  return getAppointments({
    startDate: today,
    endDate: tomorrow,
  });
}
