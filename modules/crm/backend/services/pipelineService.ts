import { Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { NotFoundError, ValidationError, ConflictError } from '../lib/errors';

export interface CreatePipelineStageInput {
  name: string;
  order: number;
  isWon?: boolean;
  isLost?: boolean;
}

export interface UpdatePipelineStageInput {
  name?: string;
  order?: number;
  isWon?: boolean;
  isLost?: boolean;
}

export async function getPipelineStages() {
  return prisma.pipelineStage.findMany({
    orderBy: { order: 'asc' },
    include: {
      _count: {
        select: { deals: true },
      },
    },
  });
}

export async function getPipelineStageById(id: string) {
  const stage = await prisma.pipelineStage.findUnique({
    where: { id },
    include: {
      _count: {
        select: { deals: true },
      },
    },
  });

  if (!stage) {
    throw new NotFoundError('Pipeline stage', id);
  }

  return stage;
}

export async function createPipelineStage(data: CreatePipelineStageInput) {
  // Validate that isWon and isLost are not both true
  if (data.isWon && data.isLost) {
    throw new ValidationError('A stage cannot be both won and lost');
  }

  // Check for duplicate name
  const existing = await prisma.pipelineStage.findFirst({
    where: { name: data.name },
  });

  if (existing) {
    throw new ConflictError(`Pipeline stage with name "${data.name}" already exists`);
  }

  return prisma.pipelineStage.create({
    data: {
      name: data.name,
      order: data.order,
      isWon: data.isWon ?? false,
      isLost: data.isLost ?? false,
    },
    include: {
      _count: {
        select: { deals: true },
      },
    },
  });
}

export async function updatePipelineStage(id: string, data: UpdatePipelineStageInput) {
  const stage = await prisma.pipelineStage.findUnique({
    where: { id },
  });

  if (!stage) {
    throw new NotFoundError('Pipeline stage', id);
  }

  // Validate that isWon and isLost are not both true
  const isWon = data.isWon ?? stage.isWon;
  const isLost = data.isLost ?? stage.isLost;
  if (isWon && isLost) {
    throw new ValidationError('A stage cannot be both won and lost');
  }

  // Check for duplicate name if name is being changed
  if (data.name && data.name !== stage.name) {
    const existing = await prisma.pipelineStage.findFirst({
      where: { name: data.name },
    });

    if (existing) {
      throw new ConflictError(`Pipeline stage with name "${data.name}" already exists`);
    }
  }

  return prisma.pipelineStage.update({
    where: { id },
    data: {
      name: data.name,
      order: data.order,
      isWon: data.isWon,
      isLost: data.isLost,
    },
    include: {
      _count: {
        select: { deals: true },
      },
    },
  });
}

export async function deletePipelineStage(id: string) {
  const stage = await prisma.pipelineStage.findUnique({
    where: { id },
    include: {
      _count: {
        select: { deals: true },
      },
    },
  });

  if (!stage) {
    throw new NotFoundError('Pipeline stage', id);
  }

  if (stage._count.deals > 0) {
    throw new ValidationError(
      `Cannot delete pipeline stage with ${stage._count.deals} deal(s). Move or delete deals first.`
    );
  }

  return prisma.pipelineStage.delete({
    where: { id },
  });
}

export async function reorderPipelineStages(stageIds: string[]) {
  // Update all stages with their new order
  const updates = stageIds.map((id, index) =>
    prisma.pipelineStage.update({
      where: { id },
      data: { order: index + 1 },
    })
  );

  await prisma.$transaction(updates);

  return getPipelineStages();
}
