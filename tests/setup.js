const request = require('supertest');
const app = require('../src/app');
const prisma = require('../src/database/prisma');

beforeAll(async () => {
  process.env.QA_MODE = 'true';
  process.env.JWT_SECRET = 'test-secret';
});

afterAll(async () => {
  await prisma.$disconnect();
});

module.exports = { request, app, prisma };
