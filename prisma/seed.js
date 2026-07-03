const { PrismaClient } = require('@prisma/client');
const adminService = require('../src/services/admin.service');

const prisma = new PrismaClient();

async function main() {
  const userCount = await prisma.user.count();
  if (userCount === 0) {
    console.log('Seeding database with demo data...');
    const result = await adminService.createDemoData();
    console.log(`Created ${result.users.length} demo users.`);
    result.users.forEach((u) => {
      console.log(`  - ${u.email} / ${u.password} (balance: R$ ${u.balance})`);
    });
  } else {
    console.log(`Database already has ${userCount} users. Skipping seed.`);
  }
}

main()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
