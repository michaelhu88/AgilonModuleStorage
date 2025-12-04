import { apiClient } from './client';
import { Contact, CreateContactInput, UpdateContactInput, ContactFilters } from '../types';

export async function getContacts(filters?: ContactFilters): Promise<Contact[]> {
  return apiClient.get<Contact[]>('/contacts', {
    companyId: filters?.companyId,
    search: filters?.search,
    tags: filters?.tags?.join(','),
  });
}

export async function getContactById(id: string): Promise<Contact> {
  return apiClient.get<Contact>(`/contacts/${id}`);
}

export async function createContact(data: CreateContactInput): Promise<Contact> {
  return apiClient.post<Contact>('/contacts', data);
}

export async function updateContact(id: string, data: UpdateContactInput): Promise<Contact> {
  return apiClient.put<Contact>(`/contacts/${id}`, data);
}

export async function deleteContact(id: string): Promise<{ deleted: boolean }> {
  return apiClient.delete<{ deleted: boolean }>(`/contacts/${id}`);
}
