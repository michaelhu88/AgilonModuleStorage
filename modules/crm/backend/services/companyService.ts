import { Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { NotFoundError, ValidationError, ConflictError } from '../lib/errors';

export interface CreateCompanyInput {
  name: string;
  website?: string;
  industry?: string;
  address?: string;
  notes?: string;
  tags?: string[];
}

export interface UpdateCompanyInput {
  name?: string;
  website?: string;
  industry?: string;
  address?: string;
  notes?: string;
  tags?: string[];
}

export interface CompanyFilters {
  industry?: string;
  search?: string;
  tags?: string[];
}

export async function getCompanies(filters?: CompanyFilters) {
  const where: Prisma.CompanyWhereInput = {};

  if (filters?.industry) {
    where.industry = filters.industry;
  }

  if (filters?.search) {
    where.OR = [
      { name: { contains: filters.search, mode: 'insensitive' } },
      { website: { contains: filters.search, mode: 'insensitive' } },
    ];
  }

  if (filters?.tags && filters.tags.length > 0) {
    where.tags = { hasSome: filters.tags };
  }

  return prisma.company.findMany({
    where,
    orderBy: { name: 'asc' },
    include: {
      _count: {
        select: { contacts: true, deals: true },
      },
    },
  });
}

export async function getCompanyById(id: string) {
  const company = await prisma.company.findUnique({
    where: { id },
    include: {
      contacts: {
        orderBy: { lastName: 'asc' },
      },
      deals: {
        include: {
          stage: true,
        },
        orderBy: { createdAt: 'desc' },
      },
      activities: {
        orderBy: { createdAt: 'desc' },
        take: 10,
      },
      _count: {
        select: { contacts: true, deals: true, activities: true },
      },
    },
  });

  if (!company) {
    throw new NotFoundError('Company', id);
  }

  return company;
}

export async function createCompany(data: CreateCompanyInput) {
  if (!data.name || data.name.trim() === '') {
    throw new ValidationError('Company name is required');
  }

  return prisma.company.create({
    data: {
      name: data.name.trim(),
      website: data.website?.trim() || null,
      industry: data.industry || null,
      address: data.address?.trim() || null,
      notes: data.notes?.trim() || null,
      tags: data.tags || [],
    },
    include: {
      _count: {
        select: { contacts: true, deals: true },
      },
    },
  });
}

export async function updateCompany(id: string, data: UpdateCompanyInput) {
  const company = await prisma.company.findUnique({
    where: { id },
  });

  if (!company) {
    throw new NotFoundError('Company', id);
  }

  if (data.name !== undefined && data.name.trim() === '') {
    throw new ValidationError('Company name cannot be empty');
  }

  return prisma.company.update({
    where: { id },
    data: {
      name: data.name?.trim(),
      website: data.website !== undefined ? (data.website?.trim() || null) : undefined,
      industry: data.industry !== undefined ? (data.industry || null) : undefined,
      address: data.address !== undefined ? (data.address?.trim() || null) : undefined,
      notes: data.notes !== undefined ? (data.notes?.trim() || null) : undefined,
      tags: data.tags,
    },
    include: {
      _count: {
        select: { contacts: true, deals: true },
      },
    },
  });
}

export async function deleteCompany(id: string) {
  const company = await prisma.company.findUnique({
    where: { id },
    include: {
      _count: {
        select: { contacts: true, deals: true },
      },
    },
  });

  if (!company) {
    throw new NotFoundError('Company', id);
  }

  if (company._count.contacts > 0 || company._count.deals > 0) {
    throw new ValidationError(
      `Cannot delete company with associated contacts or deals. Remove associations first.`
    );
  }

  return prisma.company.delete({
    where: { id },
  });
}
