import { Prisma } from '@prisma/client';
import Decimal from 'decimal.js';
import { prisma } from '../lib/prisma';
import { NotFoundError, ValidationError } from '../lib/errors';
import { toDecimal } from '../lib/utils';

export interface CreateDealInput {
  title: string;
  value?: number | string;
  stageId: string;
  contactId?: string;
  companyId?: string;
  expectedClose?: Date | string;
  probability?: number;
  description?: string;
  ownerId?: string;
}

export interface UpdateDealInput {
  title?: string;
  value?: number | string;
  stageId?: string;
  contactId?: string | null;
  companyId?: string | null;
  expectedClose?: Date | string | null;
  probability?: number | null;
  description?: string;
  ownerId?: string | null;
}

export interface DealFilters {
  stageId?: string;
  companyId?: string;
  contactId?: string;
  ownerId?: string;
  search?: string;
  isOpen?: boolean;
}

export async function getDeals(filters?: DealFilters) {
  const where: Prisma.DealWhereInput = {};

  if (filters?.stageId) {
    where.stageId = filters.stageId;
  }

  if (filters?.companyId) {
    where.companyId = filters.companyId;
  }

  if (filters?.contactId) {
    where.contactId = filters.contactId;
  }

  if (filters?.ownerId) {
    where.ownerId = filters.ownerId;
  }

  if (filters?.search) {
    where.OR = [
      { title: { contains: filters.search, mode: 'insensitive' } },
      { description: { contains: filters.search, mode: 'insensitive' } },
    ];
  }

  if (filters?.isOpen !== undefined) {
    where.stage = filters.isOpen
      ? { isWon: false, isLost: false }
      : { OR: [{ isWon: true }, { isLost: true }] };
  }

  return prisma.deal.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: {
      stage: true,
      company: {
        select: { id: true, name: true },
      },
      contact: {
        select: { id: true, firstName: true, lastName: true, email: true },
      },
      _count: {
        select: { activities: true },
      },
    },
  });
}

export async function getDealsByStage() {
  const stages = await prisma.pipelineStage.findMany({
    orderBy: { order: 'asc' },
    include: {
      deals: {
        orderBy: { createdAt: 'desc' },
        include: {
          company: {
            select: { id: true, name: true },
          },
          contact: {
            select: { id: true, firstName: true, lastName: true },
          },
        },
      },
    },
  });

  return stages;
}

export async function getDealById(id: string) {
  const deal = await prisma.deal.findUnique({
    where: { id },
    include: {
      stage: true,
      company: {
        select: { id: true, name: true, website: true, industry: true },
      },
      contact: {
        select: { id: true, firstName: true, lastName: true, email: true, phone: true },
      },
      activities: {
        orderBy: { createdAt: 'desc' },
        take: 20,
      },
      _count: {
        select: { activities: true },
      },
    },
  });

  if (!deal) {
    throw new NotFoundError('Deal', id);
  }

  return deal;
}

export async function createDeal(data: CreateDealInput) {
  if (!data.title || data.title.trim() === '') {
    throw new ValidationError('Deal title is required');
  }

  // Verify stage exists
  const stage = await prisma.pipelineStage.findUnique({
    where: { id: data.stageId },
  });
  if (!stage) {
    throw new NotFoundError('Pipeline stage', data.stageId);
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

  // Verify contact exists if provided
  if (data.contactId) {
    const contact = await prisma.contact.findUnique({
      where: { id: data.contactId },
    });
    if (!contact) {
      throw new NotFoundError('Contact', data.contactId);
    }
  }

  // Validate probability
  if (data.probability !== undefined && (data.probability < 0 || data.probability > 100)) {
    throw new ValidationError('Probability must be between 0 and 100');
  }

  const value = data.value ? toDecimal(data.value).toNumber() : 0;
  const expectedClose = data.expectedClose
    ? typeof data.expectedClose === 'string'
      ? new Date(data.expectedClose)
      : data.expectedClose
    : null;

  return prisma.deal.create({
    data: {
      title: data.title.trim(),
      value,
      stageId: data.stageId,
      contactId: data.contactId || null,
      companyId: data.companyId || null,
      expectedClose,
      probability: data.probability ?? null,
      description: data.description?.trim() || null,
      ownerId: data.ownerId || null,
    },
    include: {
      stage: true,
      company: {
        select: { id: true, name: true },
      },
      contact: {
        select: { id: true, firstName: true, lastName: true, email: true },
      },
      _count: {
        select: { activities: true },
      },
    },
  });
}

export async function updateDeal(id: string, data: UpdateDealInput) {
  const deal = await prisma.deal.findUnique({
    where: { id },
  });

  if (!deal) {
    throw new NotFoundError('Deal', id);
  }

  if (data.title !== undefined && data.title.trim() === '') {
    throw new ValidationError('Deal title cannot be empty');
  }

  // Verify stage exists if provided
  if (data.stageId) {
    const stage = await prisma.pipelineStage.findUnique({
      where: { id: data.stageId },
    });
    if (!stage) {
      throw new NotFoundError('Pipeline stage', data.stageId);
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

  // Verify contact exists if provided
  if (data.contactId) {
    const contact = await prisma.contact.findUnique({
      where: { id: data.contactId },
    });
    if (!contact) {
      throw new NotFoundError('Contact', data.contactId);
    }
  }

  // Validate probability
  if (data.probability !== undefined && data.probability !== null && (data.probability < 0 || data.probability > 100)) {
    throw new ValidationError('Probability must be between 0 and 100');
  }

  const updateData: Prisma.DealUpdateInput = {
    title: data.title?.trim(),
    description: data.description !== undefined ? (data.description?.trim() || null) : undefined,
    ownerId: data.ownerId !== undefined ? (data.ownerId || null) : undefined,
  };

  if (data.value !== undefined) {
    updateData.value = toDecimal(data.value).toNumber();
  }

  if (data.stageId !== undefined) {
    updateData.stage = { connect: { id: data.stageId } };
  }

  if (data.companyId !== undefined) {
    updateData.company = data.companyId ? { connect: { id: data.companyId } } : { disconnect: true };
  }

  if (data.contactId !== undefined) {
    updateData.contact = data.contactId ? { connect: { id: data.contactId } } : { disconnect: true };
  }

  if (data.expectedClose !== undefined) {
    updateData.expectedClose = data.expectedClose
      ? typeof data.expectedClose === 'string'
        ? new Date(data.expectedClose)
        : data.expectedClose
      : null;
  }

  if (data.probability !== undefined) {
    updateData.probability = data.probability;
  }

  return prisma.deal.update({
    where: { id },
    data: updateData,
    include: {
      stage: true,
      company: {
        select: { id: true, name: true },
      },
      contact: {
        select: { id: true, firstName: true, lastName: true, email: true },
      },
      _count: {
        select: { activities: true },
      },
    },
  });
}

export async function moveDealToStage(id: string, stageId: string) {
  const deal = await prisma.deal.findUnique({
    where: { id },
    include: { stage: true },
  });

  if (!deal) {
    throw new NotFoundError('Deal', id);
  }

  const newStage = await prisma.pipelineStage.findUnique({
    where: { id: stageId },
  });

  if (!newStage) {
    throw new NotFoundError('Pipeline stage', stageId);
  }

  return prisma.deal.update({
    where: { id },
    data: { stageId },
    include: {
      stage: true,
      company: {
        select: { id: true, name: true },
      },
      contact: {
        select: { id: true, firstName: true, lastName: true, email: true },
      },
      _count: {
        select: { activities: true },
      },
    },
  });
}

export async function deleteDeal(id: string) {
  const deal = await prisma.deal.findUnique({
    where: { id },
  });

  if (!deal) {
    throw new NotFoundError('Deal', id);
  }

  // Delete associated activities
  await prisma.activity.deleteMany({
    where: { dealId: id },
  });

  return prisma.deal.delete({
    where: { id },
  });
}

export async function getDealsSummary() {
  const stages = await prisma.pipelineStage.findMany({
    orderBy: { order: 'asc' },
    include: {
      deals: {
        select: { value: true },
      },
    },
  });

  const summary = stages.map((stage) => ({
    id: stage.id,
    name: stage.name,
    order: stage.order,
    isWon: stage.isWon,
    isLost: stage.isLost,
    dealCount: stage.deals.length,
    totalValue: stage.deals.reduce((sum, deal) => sum.plus(toDecimal(deal.value)), new Decimal(0)).toNumber(),
  }));

  const totalPipelineValue = summary
    .filter((s) => !s.isWon && !s.isLost)
    .reduce((sum, s) => sum + s.totalValue, 0);

  const wonDeals = summary.find((s) => s.isWon);
  const lostDeals = summary.find((s) => s.isLost);

  const totalClosedDeals = (wonDeals?.dealCount || 0) + (lostDeals?.dealCount || 0);
  const winRate = totalClosedDeals > 0 ? Math.round(((wonDeals?.dealCount || 0) / totalClosedDeals) * 100) : 0;

  return {
    stages: summary,
    totalPipelineValue,
    totalOpenDeals: summary.filter((s) => !s.isWon && !s.isLost).reduce((sum, s) => sum + s.dealCount, 0),
    wonDealsCount: wonDeals?.dealCount || 0,
    wonDealsValue: wonDeals?.totalValue || 0,
    lostDealsCount: lostDeals?.dealCount || 0,
    winRate,
  };
}
