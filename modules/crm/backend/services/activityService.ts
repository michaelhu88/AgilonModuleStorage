import { ActivityType, Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { NotFoundError, ValidationError } from '../lib/errors';
import { TASK_STATUS } from '../lib/constants';

export interface CreateActivityInput {
  type: ActivityType;
  content: string;
  dueDate?: Date | string;
  status?: string;
  contactId?: string;
  companyId?: string;
  dealId?: string;
  createdBy?: string;
}

export interface UpdateActivityInput {
  type?: ActivityType;
  content?: string;
  dueDate?: Date | string | null;
  status?: string | null;
}

export interface ActivityFilters {
  type?: ActivityType;
  contactId?: string;
  companyId?: string;
  dealId?: string;
  status?: string;
  startDate?: Date;
  endDate?: Date;
}

export async function getActivities(filters?: ActivityFilters) {
  const where: Prisma.ActivityWhereInput = {};

  if (filters?.type) {
    where.type = filters.type;
  }

  if (filters?.contactId) {
    where.contactId = filters.contactId;
  }

  if (filters?.companyId) {
    where.companyId = filters.companyId;
  }

  if (filters?.dealId) {
    where.dealId = filters.dealId;
  }

  if (filters?.status) {
    where.status = filters.status;
  }

  if (filters?.startDate || filters?.endDate) {
    where.createdAt = {};
    if (filters.startDate) {
      where.createdAt.gte = filters.startDate;
    }
    if (filters.endDate) {
      where.createdAt.lte = filters.endDate;
    }
  }

  return prisma.activity.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: {
      contact: {
        select: { id: true, firstName: true, lastName: true },
      },
      company: {
        select: { id: true, name: true },
      },
      deal: {
        select: { id: true, title: true },
      },
    },
  });
}

export async function getActivityById(id: string) {
  const activity = await prisma.activity.findUnique({
    where: { id },
    include: {
      contact: {
        select: { id: true, firstName: true, lastName: true, email: true },
      },
      company: {
        select: { id: true, name: true },
      },
      deal: {
        select: { id: true, title: true },
      },
    },
  });

  if (!activity) {
    throw new NotFoundError('Activity', id);
  }

  return activity;
}

export async function createActivity(data: CreateActivityInput) {
  if (!data.content || data.content.trim() === '') {
    throw new ValidationError('Activity content is required');
  }

  // At least one entity must be linked
  if (!data.contactId && !data.companyId && !data.dealId) {
    throw new ValidationError('Activity must be linked to at least one contact, company, or deal');
  }

  // Verify contact exists if provided
  if (data.contactId) {
    const contact = await prisma.contact.findUnique({
      where: { id: data.contactId },
    });
    if (!contact) {
      throw new NotFoundError('Contact', data.contactId);
    }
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

  // Verify deal exists if provided
  if (data.dealId) {
    const deal = await prisma.deal.findUnique({
      where: { id: data.dealId },
    });
    if (!deal) {
      throw new NotFoundError('Deal', data.dealId);
    }
  }

  const dueDate = data.dueDate
    ? typeof data.dueDate === 'string'
      ? new Date(data.dueDate)
      : data.dueDate
    : null;

  // Set default status for tasks
  let status = data.status || null;
  if (data.type === 'TASK' && !status) {
    status = TASK_STATUS.PENDING;
  }

  return prisma.activity.create({
    data: {
      type: data.type,
      content: data.content.trim(),
      dueDate,
      status,
      contactId: data.contactId || null,
      companyId: data.companyId || null,
      dealId: data.dealId || null,
      createdBy: data.createdBy || null,
    },
    include: {
      contact: {
        select: { id: true, firstName: true, lastName: true },
      },
      company: {
        select: { id: true, name: true },
      },
      deal: {
        select: { id: true, title: true },
      },
    },
  });
}

export async function updateActivity(id: string, data: UpdateActivityInput) {
  const activity = await prisma.activity.findUnique({
    where: { id },
  });

  if (!activity) {
    throw new NotFoundError('Activity', id);
  }

  if (data.content !== undefined && data.content.trim() === '') {
    throw new ValidationError('Activity content cannot be empty');
  }

  const dueDate = data.dueDate !== undefined
    ? data.dueDate
      ? typeof data.dueDate === 'string'
        ? new Date(data.dueDate)
        : data.dueDate
      : null
    : undefined;

  return prisma.activity.update({
    where: { id },
    data: {
      type: data.type,
      content: data.content?.trim(),
      dueDate,
      status: data.status !== undefined ? data.status : undefined,
    },
    include: {
      contact: {
        select: { id: true, firstName: true, lastName: true },
      },
      company: {
        select: { id: true, name: true },
      },
      deal: {
        select: { id: true, title: true },
      },
    },
  });
}

export async function completeTask(id: string) {
  const activity = await prisma.activity.findUnique({
    where: { id },
  });

  if (!activity) {
    throw new NotFoundError('Activity', id);
  }

  if (activity.type !== 'TASK') {
    throw new ValidationError('Only tasks can be marked as completed');
  }

  return prisma.activity.update({
    where: { id },
    data: { status: TASK_STATUS.COMPLETED },
    include: {
      contact: {
        select: { id: true, firstName: true, lastName: true },
      },
      company: {
        select: { id: true, name: true },
      },
      deal: {
        select: { id: true, title: true },
      },
    },
  });
}

export async function deleteActivity(id: string) {
  const activity = await prisma.activity.findUnique({
    where: { id },
  });

  if (!activity) {
    throw new NotFoundError('Activity', id);
  }

  return prisma.activity.delete({
    where: { id },
  });
}

export async function getRecentActivities(limit: number = 10) {
  return prisma.activity.findMany({
    orderBy: { createdAt: 'desc' },
    take: limit,
    include: {
      contact: {
        select: { id: true, firstName: true, lastName: true },
      },
      company: {
        select: { id: true, name: true },
      },
      deal: {
        select: { id: true, title: true },
      },
    },
  });
}

export async function getUpcomingTasks(limit: number = 10) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return prisma.activity.findMany({
    where: {
      type: 'TASK',
      status: TASK_STATUS.PENDING,
      dueDate: {
        gte: today,
      },
    },
    orderBy: { dueDate: 'asc' },
    take: limit,
    include: {
      contact: {
        select: { id: true, firstName: true, lastName: true },
      },
      company: {
        select: { id: true, name: true },
      },
      deal: {
        select: { id: true, title: true },
      },
    },
  });
}

export async function getOverdueTasks() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return prisma.activity.findMany({
    where: {
      type: 'TASK',
      status: TASK_STATUS.PENDING,
      dueDate: {
        lt: today,
      },
    },
    orderBy: { dueDate: 'asc' },
    include: {
      contact: {
        select: { id: true, firstName: true, lastName: true },
      },
      company: {
        select: { id: true, name: true },
      },
      deal: {
        select: { id: true, title: true },
      },
    },
  });
}
