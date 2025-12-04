import { Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { NotFoundError, ValidationError } from '../lib/errors';

export interface CreateContactInput {
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  title?: string;
  notes?: string;
  tags?: string[];
  companyId?: string;
}

export interface UpdateContactInput {
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  title?: string;
  notes?: string;
  tags?: string[];
  companyId?: string | null;
}

export interface ContactFilters {
  companyId?: string;
  search?: string;
  tags?: string[];
}

export async function getContacts(filters?: ContactFilters) {
  const where: Prisma.ContactWhereInput = {};

  if (filters?.companyId) {
    where.companyId = filters.companyId;
  }

  if (filters?.search) {
    where.OR = [
      { firstName: { contains: filters.search, mode: 'insensitive' } },
      { lastName: { contains: filters.search, mode: 'insensitive' } },
      { email: { contains: filters.search, mode: 'insensitive' } },
    ];
  }

  if (filters?.tags && filters.tags.length > 0) {
    where.tags = { hasSome: filters.tags };
  }

  return prisma.contact.findMany({
    where,
    orderBy: [{ lastName: 'asc' }, { firstName: 'asc' }],
    include: {
      company: {
        select: { id: true, name: true },
      },
      _count: {
        select: { deals: true, activities: true },
      },
    },
  });
}

export async function getContactById(id: string) {
  const contact = await prisma.contact.findUnique({
    where: { id },
    include: {
      company: {
        select: { id: true, name: true, website: true, industry: true },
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
        select: { deals: true, activities: true },
      },
    },
  });

  if (!contact) {
    throw new NotFoundError('Contact', id);
  }

  return contact;
}

export async function createContact(data: CreateContactInput) {
  if (!data.firstName || data.firstName.trim() === '') {
    throw new ValidationError('First name is required');
  }

  if (!data.lastName || data.lastName.trim() === '') {
    throw new ValidationError('Last name is required');
  }

  // Verify company exists if provided
  if (data.companyId) {
    const company = await prisma.company.findUnique({
      where: { id: data.companyId },
    });
    if (!company) {
      throw new NotFoundError('Company', data.companyId);
    }
  }

  return prisma.contact.create({
    data: {
      firstName: data.firstName.trim(),
      lastName: data.lastName.trim(),
      email: data.email?.trim() || null,
      phone: data.phone?.trim() || null,
      title: data.title?.trim() || null,
      notes: data.notes?.trim() || null,
      tags: data.tags || [],
      companyId: data.companyId || null,
    },
    include: {
      company: {
        select: { id: true, name: true },
      },
      _count: {
        select: { deals: true, activities: true },
      },
    },
  });
}

export async function updateContact(id: string, data: UpdateContactInput) {
  const contact = await prisma.contact.findUnique({
    where: { id },
  });

  if (!contact) {
    throw new NotFoundError('Contact', id);
  }

  if (data.firstName !== undefined && data.firstName.trim() === '') {
    throw new ValidationError('First name cannot be empty');
  }

  if (data.lastName !== undefined && data.lastName.trim() === '') {
    throw new ValidationError('Last name cannot be empty');
  }

  // Verify company exists if provided
  if (data.companyId) {
    const company = await prisma.company.findUnique({
      where: { id: data.companyId },
    });
    if (!company) {
      throw new NotFoundError('Company', data.companyId);
    }
  }

  return prisma.contact.update({
    where: { id },
    data: {
      firstName: data.firstName?.trim(),
      lastName: data.lastName?.trim(),
      email: data.email !== undefined ? (data.email?.trim() || null) : undefined,
      phone: data.phone !== undefined ? (data.phone?.trim() || null) : undefined,
      title: data.title !== undefined ? (data.title?.trim() || null) : undefined,
      notes: data.notes !== undefined ? (data.notes?.trim() || null) : undefined,
      tags: data.tags,
      companyId: data.companyId !== undefined ? (data.companyId || null) : undefined,
    },
    include: {
      company: {
        select: { id: true, name: true },
      },
      _count: {
        select: { deals: true, activities: true },
      },
    },
  });
}

export async function deleteContact(id: string) {
  const contact = await prisma.contact.findUnique({
    where: { id },
    include: {
      _count: {
        select: { deals: true },
      },
    },
  });

  if (!contact) {
    throw new NotFoundError('Contact', id);
  }

  if (contact._count.deals > 0) {
    throw new ValidationError(
      `Cannot delete contact with ${contact._count.deals} deal(s). Remove deal associations first.`
    );
  }

  // Delete associated activities
  await prisma.activity.deleteMany({
    where: { contactId: id },
  });

  return prisma.contact.delete({
    where: { id },
  });
}
