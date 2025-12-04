import { apiClient } from './client';
import { Company, CreateCompanyInput, UpdateCompanyInput, CompanyFilters } from '../types';

export async function getCompanies(filters?: CompanyFilters): Promise<Company[]> {
  return apiClient.get<Company[]>('/companies', {
    industry: filters?.industry,
    search: filters?.search,
    tags: filters?.tags?.join(','),
  });
}

export async function getCompanyById(id: string): Promise<Company> {
  return apiClient.get<Company>(`/companies/${id}`);
}

export async function createCompany(data: CreateCompanyInput): Promise<Company> {
  return apiClient.post<Company>('/companies', data);
}

export async function updateCompany(id: string, data: UpdateCompanyInput): Promise<Company> {
  return apiClient.put<Company>(`/companies/${id}`, data);
}

export async function deleteCompany(id: string): Promise<{ deleted: boolean }> {
  return apiClient.delete<{ deleted: boolean }>(`/companies/${id}`);
}
