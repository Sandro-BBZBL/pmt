import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...\n');

  // Check if admin already exists
  const existingAdmin = await prisma.user.findUnique({
    where: { email: 'admin@customcraft.ch' },
  });

  if (existingAdmin) {
    console.log('⏭  Admin user already exists. Skipping seed.\n');
    return;
  }

  // Create default admin user
  const hashedPassword = await bcrypt.hash('Admin@2024!', 12);

  const admin = await prisma.user.create({
    data: {
      email: 'admin@customcraft.ch',
      password: hashedPassword,
      firstName: 'Admin',
      lastName: 'User',
      role: 'ADMIN',
      isActive: true,
    },
  });

  console.log('✅ Admin user created:');
  console.log('   📧 Email:    admin@customcraft.ch');
  console.log('   🔑 Password: Admin@2024!');
  console.log('   ⚠️  CHANGE THIS PASSWORD IMMEDIATELY IN PRODUCTION!\n');

  // Create some sample customers
  const customer1 = await prisma.customer.create({
    data: {
      name: 'Müller AG',
      email: 'info@mueller-ag.ch',
      phone: '+41 44 123 45 67',
      company: 'Müller AG',
      status: 'ACTIVE',
    },
  });

  const customer2 = await prisma.customer.create({
    data: {
      name: 'Weber GmbH',
      email: 'kontakt@weber-gmbh.ch',
      phone: '+41 31 987 65 43',
      company: 'Weber GmbH',
      status: 'ACTIVE',
    },
  });

  const customer3 = await prisma.customer.create({
    data: {
      name: 'Fischer & Partner',
      email: 'office@fischer-partner.ch',
      company: 'Fischer & Partner',
      status: 'LEAD',
    },
  });

  console.log('✅ Sample customers created (3)\n');

  // Create sample projects
  const project1 = await prisma.project.create({
    data: {
      name: 'Website Redesign',
      description: 'Complete redesign of the company website with modern UI/UX',
      status: 'IN_PROGRESS',
      priority: 'HIGH',
      startDate: new Date('2024-01-15'),
      dueDate: new Date('2024-06-30'),
      budget: 25000,
      customerId: customer1.id,
      createdById: admin.id,
      members: {
        create: { userId: admin.id, role: 'lead' },
      },
    },
  });

  const project2 = await prisma.project.create({
    data: {
      name: 'Mobile App Development',
      description: 'iOS and Android app for customer self-service portal',
      status: 'PLANNING',
      priority: 'MEDIUM',
      startDate: new Date('2024-03-01'),
      dueDate: new Date('2024-09-30'),
      budget: 50000,
      customerId: customer2.id,
      createdById: admin.id,
      members: {
        create: { userId: admin.id, role: 'lead' },
      },
    },
  });

  await prisma.project.create({
    data: {
      name: 'Brand Identity Package',
      description: 'Logo, color scheme, and brand guidelines',
      status: 'REVIEW',
      priority: 'LOW',
      startDate: new Date('2024-02-01'),
      dueDate: new Date('2024-04-15'),
      budget: 8000,
      customerId: customer3.id,
      createdById: admin.id,
      members: {
        create: { userId: admin.id, role: 'lead' },
      },
    },
  });

  console.log('✅ Sample projects created (3)\n');

  // Create sample finance entries
  await prisma.finance.createMany({
    data: [
      {
        projectId: project1.id,
        userId: admin.id,
        type: 'INCOME',
        category: 'Project Payment',
        amount: 12500,
        currency: 'CHF',
        description: 'First milestone payment',
        date: new Date('2024-02-15'),
      },
      {
        projectId: project1.id,
        userId: admin.id,
        type: 'EXPENSE',
        category: 'Software License',
        amount: 500,
        currency: 'CHF',
        description: 'Design tool subscription',
        date: new Date('2024-01-20'),
      },
      {
        projectId: project2.id,
        userId: admin.id,
        type: 'INCOME',
        category: 'Project Deposit',
        amount: 15000,
        currency: 'CHF',
        description: 'Initial deposit payment',
        date: new Date('2024-03-05'),
      },
      {
        userId: admin.id,
        type: 'EXPENSE',
        category: 'Office Supplies',
        amount: 250,
        currency: 'CHF',
        description: 'Monthly office supplies',
        date: new Date('2024-03-01'),
      },
    ],
  });

  console.log('✅ Sample finance entries created (4)\n');

  // Create welcome notification
  await prisma.notification.create({
    data: {
      userId: admin.id,
      title: 'Welcome to Custom Craft PMT!',
      message: 'Your project management system is ready. Start by creating users, projects, and customers.',
      type: 'SUCCESS',
      link: '/',
    },
  });

  console.log('✅ Welcome notification created\n');
  console.log('🎉 Database seeding complete!\n');
}

main()
  .catch((e) => {
    console.error('❌ Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
