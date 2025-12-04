import apiClient from './client';
import {
  Payment,
  PaymentFilters,
  CreatePaymentInput,
} from '../types';

export async function getPayments(filters?: PaymentFilters): Promise<Payment[]> {
  return apiClient.get<Payment[]>('/payments', {
    invoiceId: filters?.invoiceId,
    startDate: filters?.startDate,
    endDate: filters?.endDate,
    method: filters?.method,
  });
}

export async function getPaymentById(id: string): Promise<Payment> {
  return apiClient.get<Payment>(`/payments/${id}`);
}

export async function createPayment(data: CreatePaymentInput): Promise<Payment> {
  return apiClient.post<Payment>('/payments', data);
}
