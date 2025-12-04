import { Prisma, AppointmentStatus } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { NotFoundError, ValidationError, OverlapError, InvalidStatusTransitionError } from '../lib/errors';
import { isValidStatusTransition, isTerminalStatus, AppointmentStatusType } from '../lib/constants';

export interface CreateAppointmentInput {
  customerId?: string | null;
  staffId?: string | null;
  startTime: Date | string;
  endTime: Date | string;
  title?: string | null;
  notes?: string | null;
}

export interface UpdateAppointmentInput {
  customerId?: string | null;
  staffId?: string | null;
  startTime?: Date | string;
  endTime?: Date | string;
  title?: string | null;
  notes?: string | null;
  status?: AppointmentStatus;
}

export interface AppointmentFilters {
  startDate?: Date | string;
  endDate?: Date | string;
  staffId?: string;
  customerId?: string;
  status?: AppointmentStatus;
  search?: string;
}

// Helper to parse date
function parseDate(date: Date | string): Date {
  return date instanceof Date ? date : new Date(date);
}

// Check for overlapping appointments for a staff member
export async function checkOverlap(
  staffId: string,
  startTime: Date,
  endTime: Date,
  excludeId?: string
): Promise<{ hasOverlap: boolean; overlappingAppointment?: { id: string; startTime: Date; endTime: Date } }> {
  const where: Prisma.AppointmentWhereInput = {
    staffId,
    status: { notIn: ['CANCELLED', 'NO_SHOW'] },
    AND: [
      { startTime: { lt: endTime } },
      { endTime: { gt: startTime } },
    ],
  };

  if (excludeId) {
    where.id = { not: excludeId };
  }

  const overlapping = await prisma.appointment.findFirst({
    where,
    select: { id: true, startTime: true, endTime: true },
  });

  return {
    hasOverlap: !!overlapping,
    overlappingAppointment: overlapping || undefined,
  };
}

export async function getAppointments(filters?: AppointmentFilters) {
  const where: Prisma.AppointmentWhereInput = {};

  if (filters?.startDate) {
    where.startTime = { ...where.startTime as object, gte: parseDate(filters.startDate) };
  }

  if (filters?.endDate) {
    where.endTime = { ...where.endTime as object, lte: parseDate(filters.endDate) };
  }

  if (filters?.staffId) {
    where.staffId = filters.staffId;
  }

  if (filters?.customerId) {
    where.customerId = filters.customerId;
  }

  if (filters?.status) {
    where.status = filters.status;
  }

  if (filters?.search) {
    where.OR = [
      { title: { contains: filters.search, mode: 'insensitive' } },
      { notes: { contains: filters.search, mode: 'insensitive' } },
      { customer: { firstName: { contains: filters.search, mode: 'insensitive' } } },
      { customer: { lastName: { contains: filters.search, mode: 'insensitive' } } },
    ];
  }

  return prisma.appointment.findMany({
    where,
    orderBy: { startTime: 'asc' },
    include: {
      staff: {
        select: { id: true, name: true, color: true, role: true },
      },
      customer: {
        select: { id: true, firstName: true, lastName: true, email: true, phone: true },
      },
    },
  });
}

export async function getAppointmentById(id: string) {
  const appointment = await prisma.appointment.findUnique({
    where: { id },
    include: {
      staff: {
        select: { id: true, name: true, color: true, role: true, email: true, phone: true },
      },
      customer: {
        select: { id: true, firstName: true, lastName: true, email: true, phone: true, title: true },
      },
    },
  });

  if (!appointment) {
    throw new NotFoundError('Appointment', id);
  }

  return appointment;
}

export async function createAppointment(data: CreateAppointmentInput) {
  const startTime = parseDate(data.startTime);
  const endTime = parseDate(data.endTime);

  // Validate times
  if (startTime >= endTime) {
    throw new ValidationError('End time must be after start time');
  }

  // Validate staff exists if provided
  if (data.staffId) {
    const staff = await prisma.staff.findUnique({
      where: { id: data.staffId },
    });
    if (!staff) {
      throw new NotFoundError('Staff', data.staffId);
    }
    if (!staff.isActive) {
      throw new ValidationError('Cannot assign appointment to inactive staff member');
    }

    // Check for overlapping appointments
    const { hasOverlap, overlappingAppointment } = await checkOverlap(data.staffId, startTime, endTime);
    if (hasOverlap) {
      throw new OverlapError(staff.name, startTime, endTime);
    }
  }

  // Validate customer exists if provided
  if (data.customerId) {
    const customer = await prisma.contact.findUnique({
      where: { id: data.customerId },
    });
    if (!customer) {
      throw new NotFoundError('Customer (Contact)', data.customerId);
    }
  }

  return prisma.appointment.create({
    data: {
      customerId: data.customerId || null,
      staffId: data.staffId || null,
      startTime,
      endTime,
      title: data.title?.trim() || null,
      notes: data.notes?.trim() || null,
      status: 'SCHEDULED',
    },
    include: {
      staff: {
        select: { id: true, name: true, color: true, role: true },
      },
      customer: {
        select: { id: true, firstName: true, lastName: true, email: true, phone: true },
      },
    },
  });
}

export async function updateAppointment(id: string, data: UpdateAppointmentInput) {
  const appointment = await prisma.appointment.findUnique({
    where: { id },
    include: { staff: true },
  });

  if (!appointment) {
    throw new NotFoundError('Appointment', id);
  }

  // Cannot update terminal appointments
  if (isTerminalStatus(appointment.status as AppointmentStatusType)) {
    throw new ValidationError(`Cannot update ${appointment.status.toLowerCase()} appointment`);
  }

  const startTime = data.startTime ? parseDate(data.startTime) : appointment.startTime;
  const endTime = data.endTime ? parseDate(data.endTime) : appointment.endTime;

  // Validate times
  if (startTime >= endTime) {
    throw new ValidationError('End time must be after start time');
  }

  // Validate staff exists if changing
  const staffId = data.staffId !== undefined ? data.staffId : appointment.staffId;
  if (staffId) {
    const staff = await prisma.staff.findUnique({
      where: { id: staffId },
    });
    if (!staff) {
      throw new NotFoundError('Staff', staffId);
    }
    if (!staff.isActive) {
      throw new ValidationError('Cannot assign appointment to inactive staff member');
    }

    // Check for overlapping appointments if staff or time changed
    if (
      data.staffId !== undefined ||
      data.startTime !== undefined ||
      data.endTime !== undefined
    ) {
      const { hasOverlap } = await checkOverlap(staffId, startTime, endTime, id);
      if (hasOverlap) {
        throw new OverlapError(staff.name, startTime, endTime);
      }
    }
  }

  // Validate customer exists if changing
  if (data.customerId) {
    const customer = await prisma.contact.findUnique({
      where: { id: data.customerId },
    });
    if (!customer) {
      throw new NotFoundError('Customer (Contact)', data.customerId);
    }
  }

  // Validate status transition if changing
  if (data.status && data.status !== appointment.status) {
    if (!isValidStatusTransition(appointment.status as AppointmentStatusType, data.status as AppointmentStatusType)) {
      throw new InvalidStatusTransitionError(appointment.status, data.status);
    }
  }

  return prisma.appointment.update({
    where: { id },
    data: {
      customerId: data.customerId !== undefined ? (data.customerId || null) : undefined,
      staffId: data.staffId !== undefined ? (data.staffId || null) : undefined,
      startTime: data.startTime ? startTime : undefined,
      endTime: data.endTime ? endTime : undefined,
      title: data.title !== undefined ? (data.title?.trim() || null) : undefined,
      notes: data.notes !== undefined ? (data.notes?.trim() || null) : undefined,
      status: data.status,
    },
    include: {
      staff: {
        select: { id: true, name: true, color: true, role: true },
      },
      customer: {
        select: { id: true, firstName: true, lastName: true, email: true, phone: true },
      },
    },
  });
}

export async function deleteAppointment(id: string) {
  const appointment = await prisma.appointment.findUnique({
    where: { id },
  });

  if (!appointment) {
    throw new NotFoundError('Appointment', id);
  }

  // Cannot delete completed appointments
  if (appointment.status === 'COMPLETED') {
    throw new ValidationError('Cannot delete completed appointments');
  }

  return prisma.appointment.delete({
    where: { id },
  });
}

export async function setAppointmentStatus(id: string, status: AppointmentStatus) {
  const appointment = await prisma.appointment.findUnique({
    where: { id },
  });

  if (!appointment) {
    throw new NotFoundError('Appointment', id);
  }

  if (!isValidStatusTransition(appointment.status as AppointmentStatusType, status as AppointmentStatusType)) {
    throw new InvalidStatusTransitionError(appointment.status, status);
  }

  return prisma.appointment.update({
    where: { id },
    data: { status },
    include: {
      staff: {
        select: { id: true, name: true, color: true, role: true },
      },
      customer: {
        select: { id: true, firstName: true, lastName: true, email: true, phone: true },
      },
    },
  });
}

// Get appointments for a specific date range (useful for calendar views)
export async function getAppointmentsForDateRange(
  startDate: Date,
  endDate: Date,
  staffId?: string
) {
  const where: Prisma.AppointmentWhereInput = {
    AND: [
      { startTime: { lt: endDate } },
      { endTime: { gt: startDate } },
    ],
  };

  if (staffId) {
    where.staffId = staffId;
  }

  return prisma.appointment.findMany({
    where,
    orderBy: { startTime: 'asc' },
    include: {
      staff: {
        select: { id: true, name: true, color: true },
      },
      customer: {
        select: { id: true, firstName: true, lastName: true },
      },
    },
  });
}

// Get today's appointments summary
export async function getTodaysSummary() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const appointments = await prisma.appointment.findMany({
    where: {
      startTime: { gte: today, lt: tomorrow },
    },
    include: {
      staff: { select: { id: true, name: true, color: true } },
      customer: { select: { firstName: true, lastName: true } },
    },
    orderBy: { startTime: 'asc' },
  });

  const statusCounts = appointments.reduce((acc, apt) => {
    acc[apt.status] = (acc[apt.status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return {
    total: appointments.length,
    statusCounts,
    appointments,
  };
}
