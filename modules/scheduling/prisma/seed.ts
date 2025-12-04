import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding Scheduling database...');

  // Clear existing scheduling data (but NOT contacts - those belong to CRM)
  await prisma.appointment.deleteMany();
  await prisma.staff.deleteMany();

  console.log('Creating staff members...');

  // Create default staff members
  const sarah = await prisma.staff.create({
    data: {
      name: 'Sarah Johnson',
      email: 'sarah@example.com',
      phone: '555-0101',
      role: 'Lead Therapist',
      color: '#3B82F6',
      isActive: true,
    },
  });

  const mike = await prisma.staff.create({
    data: {
      name: 'Mike Chen',
      email: 'mike@example.com',
      phone: '555-0102',
      role: 'Therapist',
      color: '#10B981',
      isActive: true,
    },
  });

  const lisa = await prisma.staff.create({
    data: {
      name: 'Lisa Park',
      email: 'lisa@example.com',
      phone: '555-0103',
      role: 'Therapist',
      color: '#F59E0B',
      isActive: true,
    },
  });

  console.log('Creating sample appointments...');

  // Create sample appointments for today and upcoming days
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Helper to create date at specific hour
  const atHour = (daysFromNow: number, hour: number): Date => {
    const date = new Date(today);
    date.setDate(date.getDate() + daysFromNow);
    date.setHours(hour, 0, 0, 0);
    return date;
  };

  // Today's appointments
  await prisma.appointment.createMany({
    data: [
      {
        staffId: sarah.id,
        startTime: atHour(0, 9),
        endTime: atHour(0, 10),
        title: '60-min Deep Tissue',
        notes: 'Focus on upper back',
        status: 'COMPLETED',
      },
      {
        staffId: sarah.id,
        startTime: atHour(0, 11),
        endTime: atHour(0, 12),
        title: '60-min Swedish Massage',
        status: 'CONFIRMED',
      },
      {
        staffId: mike.id,
        startTime: atHour(0, 10),
        endTime: atHour(0, 11),
        title: '60-min Sports Massage',
        notes: 'Runner, focus on legs',
        status: 'IN_PROGRESS',
      },
      {
        staffId: mike.id,
        startTime: atHour(0, 14),
        endTime: atHour(0, 15),
        title: '60-min Relaxation',
        status: 'SCHEDULED',
      },
      {
        staffId: lisa.id,
        startTime: atHour(0, 9),
        endTime: atHour(0, 10),
        title: '60-min Hot Stone',
        status: 'COMPLETED',
      },
    ],
  });

  // Tomorrow's appointments
  await prisma.appointment.createMany({
    data: [
      {
        staffId: sarah.id,
        startTime: atHour(1, 10),
        endTime: atHour(1, 11),
        title: '60-min Swedish Massage',
        status: 'CONFIRMED',
      },
      {
        staffId: sarah.id,
        startTime: atHour(1, 14),
        endTime: atHour(1, 15),
        title: '60-min Deep Tissue',
        status: 'SCHEDULED',
      },
      {
        staffId: mike.id,
        startTime: atHour(1, 9),
        endTime: atHour(1, 10),
        title: '60-min Sports Massage',
        status: 'SCHEDULED',
      },
      {
        staffId: lisa.id,
        startTime: atHour(1, 11),
        endTime: atHour(1, 12),
        title: '60-min Aromatherapy',
        status: 'SCHEDULED',
      },
    ],
  });

  // Next week appointments
  await prisma.appointment.createMany({
    data: [
      {
        staffId: sarah.id,
        startTime: atHour(7, 10),
        endTime: atHour(7, 11),
        title: '60-min Couples Massage',
        status: 'SCHEDULED',
      },
      {
        staffId: mike.id,
        startTime: atHour(7, 14),
        endTime: atHour(7, 15),
        title: '60-min Thai Massage',
        status: 'SCHEDULED',
      },
    ],
  });

  const appointmentCount = await prisma.appointment.count();
  const staffCount = await prisma.staff.count();

  console.log('Seed completed successfully!');
  console.log(`Created ${staffCount} staff members`);
  console.log(`Created ${appointmentCount} sample appointments`);
}

main()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
