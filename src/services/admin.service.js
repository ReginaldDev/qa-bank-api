const prisma = require('../database/prisma');
const bcrypt = require('bcrypt');
const config = require('../config');
const { resetTransactionCounter, generateAccountNumber, generateCardNumber } = require('../utils/idGenerator');

const DEMO_USERS = [
  {
    email: 'maria.silva@qabank.com',
    password: 'Senha@123',
    fullName: 'Maria Silva',
    cpf: '52998224725',
    phone: '11999887766',
    balance: 15000,
  },
  {
    email: 'joao.santos@qabank.com',
    password: 'Senha@123',
    fullName: 'João Santos',
    cpf: '11144477735',
    phone: '21988776655',
    balance: 8500.5,
  },
  {
    email: 'ana.oliveira@qabank.com',
    password: 'Senha@123',
    fullName: 'Ana Oliveira',
    cpf: '39053344705',
    phone: '31977665544',
    balance: 3200,
  },
  {
    email: 'carlos.ferreira@qabank.com',
    password: 'Senha@123',
    fullName: 'Carlos Ferreira',
    cpf: '15350946056',
    phone: '41966554433',
    balance: 500,
  },
  {
    email: 'admin@qabank.com',
    password: 'Admin@123',
    fullName: 'Admin QA Bank',
    cpf: '00000000191',
    phone: '11900000000',
    balance: 100000,
    role: 'ADMIN',
  },
  {
    email: 'supervisor@qabank.com',
    password: 'Super@123',
    fullName: 'Supervisor Atendimento',
    cpf: '12345678909',
    phone: '11911111111',
    balance: 0,
    role: 'SUPERVISOR',
  },
  {
    email: 'analyst@qabank.com',
    password: 'Analyst@123',
    fullName: 'Analyst Interno',
    cpf: '98765432100',
    phone: '11922222222',
    balance: 0,
    role: 'ANALYST',
  },
];

const adminService = {
  async resetDatabase() {
    await prisma.idempotencyRecord.deleteMany();
    await prisma.notification.deleteMany();
    await prisma.statement.deleteMany();
    await prisma.transaction.deleteMany();
    await prisma.pixTransfer.deleteMany();
    await prisma.pixKey.deleteMany();
    await prisma.card.deleteMany();
    await prisma.mfaToken.deleteMany();
    await prisma.refreshToken.deleteMany();
    await prisma.device.deleteMany();
    await prisma.account.deleteMany();
    await prisma.user.deleteMany();
    resetTransactionCounter();
    return { message: 'Database reset successfully.' };
  },

  async createDemoData() {
    await this.resetDatabase();
    const created = [];

    for (const demo of DEMO_USERS) {
      const hashedPassword = await bcrypt.hash(demo.password, 10);
      const accountNumber = generateAccountNumber();
      const cardNumber = generateCardNumber();
      const expirationDate = `${String(new Date().getFullYear() + 5).slice(-2)}/12`;

      const user = await prisma.user.create({
        data: {
          email: demo.email,
          password: hashedPassword,
          fullName: demo.fullName,
          cpf: demo.cpf,
          phone: demo.phone,
          role: demo.role || 'CUSTOMER',
          account: {
            create: {
              accountNumber,
              branch: config.bank.branch,
              balance: demo.balance,
              dailyLimit: config.bank.defaultDailyLimit,
            },
          },
        },
        include: { account: true },
      });

      await prisma.card.create({
        data: {
          accountId: user.account.id,
          cardNumber,
          holderName: demo.fullName.toUpperCase(),
          expirationDate,
        },
      });

      await prisma.pixKey.createMany({
        data: [
          { accountId: user.account.id, keyType: 'EMAIL', keyValue: demo.email },
          { accountId: user.account.id, keyType: 'CPF', keyValue: demo.cpf },
          { accountId: user.account.id, keyType: 'PHONE', keyValue: demo.phone },
        ],
      });

      await prisma.statement.create({
        data: {
          accountId: user.account.id,
          transactionId: `TXN-SEED-${user.account.id.slice(0, 8)}`,
          type: 'DEPOSIT',
          amount: demo.balance,
          balanceAfter: demo.balance,
          description: 'Depósito inicial - conta demo',
        },
      });

      await prisma.notification.create({
        data: {
          userId: user.id,
          title: 'Conta Demo Criada',
          message: `Bem-vindo, ${demo.fullName}! Sua conta demo está pronta.`,
          type: 'WELCOME',
        },
      });

      created.push({
        email: demo.email,
        password: demo.password,
        fullName: demo.fullName,
        role: demo.role || 'CUSTOMER',
        accountNumber,
        balance: demo.balance,
        pixKeys: [demo.email, demo.cpf, demo.phone],
      });
    }

    return {
      message: 'Demo data created successfully.',
      users: created,
    };
  },
};

module.exports = adminService;
