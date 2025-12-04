import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding CRM database...');

  // Clear existing data
  await prisma.activity.deleteMany();
  await prisma.deal.deleteMany();
  await prisma.contact.deleteMany();
  await prisma.company.deleteMany();
  await prisma.pipelineStage.deleteMany();

  console.log('Creating pipeline stages...');

  // Create default pipeline stages
  await Promise.all([
    prisma.pipelineStage.create({
      data: {
        name: 'Lead',
        order: 1,
        isWon: false,
        isLost: false,
      },
    }),
    prisma.pipelineStage.create({
      data: {
        name: 'Qualified',
        order: 2,
        isWon: false,
        isLost: false,
      },
    }),
    prisma.pipelineStage.create({
      data: {
        name: 'Proposal',
        order: 3,
        isWon: false,
        isLost: false,
      },
    }),
    prisma.pipelineStage.create({
      data: {
        name: 'Negotiation',
        order: 4,
        isWon: false,
        isLost: false,
      },
    }),
    prisma.pipelineStage.create({
      data: {
        name: 'Won',
        order: 5,
        isWon: true,
        isLost: false,
      },
    }),
    prisma.pipelineStage.create({
      data: {
        name: 'Lost',
        order: 6,
        isWon: false,
        isLost: true,
      },
    }),
  ]);

  console.log('Seed completed successfully!');
  console.log('Created 6 pipeline stages (Lead, Qualified, Proposal, Negotiation, Won, Lost)');
}

main()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
