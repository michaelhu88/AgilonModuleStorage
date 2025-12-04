import { Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { NotFoundError, ValidationError, ConflictError } from '../lib/errors';
import { getNextStaffColor } from '../lib/constants';

export interface CreateStaffInput {
  name: string;
  email?: string | null;
  phone?: string | null;
  role?: string | null;
  color?: string | null;
  isActive?: boolean;
}

export interface UpdateStaffInput {
  name?: string;
  email?: string | null;
  phone?: string | null;
  role?: string | null;
  color?: string | null;
  isActive?: boolean;
}

export interface StaffFilters {
  isActive?: boolean;
  search?: string;
}

export async function getStaff(filters?: StaffFilters) {
  const where: Prisma.StaffWhereInput = {};

  if (filters?.isActive !== undefined) {
    where.isActive = filters.isActive;
  }

  if (filters?.search) {
    where.OR = [
      { name: { contains: filters.search, mode: 'insensitive' } },
      { email: { contains: filters.search, mode: 'insensitive' } },
      { role: { contains: filters.search, mode: 'insensitive' } },
    ];
  }

  return prisma.staff.findMany({
    where,
    orderBy: { name: 'asc' },
    include: {
      _count: {
        select: { appointments: true },
      },
    },
  });
}

export async function getStaffById(id: string) {
  const staff = await prisma.staff.findUnique({
    where: { id },
    include: {
      appointments: {
        where: {
          startTime: { gte: new Date() },
        },
        orderBy: { startTime: 'asc' },
        take: 10,
        include: {
          customer: {
            select: { id: true, firstName: true, lastName: true, email: true, phone: true },
          },
        },
      },
      _count: {
        select: { appointments: true },
      },
    },
  });

  if (!staff) {
    throw new NotFoundError('Staff', id);
  }

  return staff;
}

export async function createStaff(data: CreateStaffInput) {
  if (!data.name || data.name.trim() === '') {
    throw new ValidationError('Name is required');
  }

  // Auto-assign a color if not provided
  let color = data.color;
  if (!color) {
    const existingStaff = await prisma.staff.findMany({
      select: { color: true },
    });
    const existingColors = existingStaff
      .map((s) => s.color)
      .filter((c): c is string => c !== null);
    color = getNextStaffColor(existingColors);
  }

  return prisma.staff.create({
    data: {
      name: data.name.trim(),
      email: data.email?.trim() || null,
      phone: data.phone?.trim() || null,
      role: data.role?.trim() || null,
      color,
      isActive: data.isActive ?? true,
    },
    include: {
      _count: {
        select: { appointments: true },
      },
    },
  });
}

export async function updateStaff(id: string, data: UpdateStaffInput) {
  const staff = await prisma.staff.findUnique({
    where: { id },
  });

  if (!staff) {
    throw new NotFoundError('Staff', id);
  }

  if (data.name !== undefined && data.name.trim() === '') {
    throw new ValidationError('Name cannot be empty');
  }

  return prisma.staff.update({
    where: { id },
    data: {
      name: data.name?.trim(),
      email: data.email !== undefined ? (data.email?.trim() || null) : undefined,
      phone: data.phone !== undefined ? (data.phone?.trim() || null) : undefined,
      role: data.role !== undefined ? (data.role?.trim() || null) : undefined,
      color: data.color !== undefined ? (data.color || null) : undefined,
      isActive: data.isActive,
    },
    include: {
      _count: {
        select: { appointments: true },
      },
    },
  });
}

export async function deleteStaff(id: string) {
  const staff = await prisma.staff.findUnique({
    where: { id },
    include: {
      _count: {
        select: { appointments: true },
      },
      appointments: {
        where: {
          startTime: { gte: new Date() },
          status: { notIn: ['COMPLETED', 'CANCELLED', 'NO_SHOW'] },
        },
        take: 1,
      },
    },
  });

  if (!staff) {
    throw new NotFoundError('Staff', id);
  }

  // Check if staff has upcoming appointments
  if (staff.appointments.length > 0) {
    throw new ConflictError(
      `Cannot delete staff member "${staff.name}" with upcoming appointments. Cancel or reassign appointments first.`
    );
  }

  // If staff has past appointments, soft delete by deactivating
  if (staff._count.appointments > 0) {
    return prisma.staff.update({
      where: { id },
      data: { isActive: false },
    });
  }

  // No appointments - safe to hard delete
  return prisma.staff.delete({
    where: { id },
  });
}

export async function getActiveStaff() {
  return prisma.staff.findMany({
    where: { isActive: true },
    orderBy: { name: 'asc' },
    select: {
      id: true,
      name: true,
      color: true,
      role: true,
    },
  });
}
