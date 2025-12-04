import apiClient from './client';
import {
  Invoice,
  InvoiceFilters,
  CreateInvoiceInput,
  UpdateInvoiceInput,
  Payment,
  CreatePaymentInput,
} from '../types';

export async function getInvoices(filters?: InvoiceFilters): Promise<Invoice[]> {
  return apiClient.get<Invoice[]>('/invoices', {
    status: filters?.status,
    startDate: filters?.startDate,
    endDate: filters?.endDate,
    customerName: filters?.customerName,
    search: filters?.search,
  });
}

export async function getInvoiceById(id: string): Promise<Invoice> {
  return apiClient.get<Invoice>(`/invoices/${id}`);
}

export async function createInvoice(data: CreateInvoiceInput): Promise<Invoice> {
  return apiClient.post<Invoice>('/invoices', data);
}

export async function updateInvoice(id: string, data: UpdateInvoiceInput): Promise<Invoice> {
  return apiClient.put<Invoice>(`/invoices/${id}`, data);
}

export async function deleteInvoice(id: string): Promise<{ deleted: boolean }> {
  return apiClient.delete<{ deleted: boolean }>(`/invoices/${id}`);
}

export async function sendInvoice(id: string): Promise<Invoice> {
  return apiClient.post<Invoice>(`/invoices/${id}/send`);
}

export async function cancelInvoice(id: string): Promise<Invoice> {
  return apiClient.post<Invoice>(`/invoices/${id}/cancel`);
}

export async function getInvoicePayments(invoiceId: string): Promise<Payment[]> {
  return apiClient.get<Payment[]>(`/invoices/${invoiceId}/payments`);
}

export async function recordPaymentForInvoice(
  invoiceId: string,
  data: Omit<CreatePaymentInput, 'invoiceId'>
): Promise<Payment> {
  return apiClient.post<Payment>(`/invoices/${invoiceId}/payments`, data);
}
