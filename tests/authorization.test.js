const { request, app } = require('./setup');
const adminService = require('../src/services/admin.service');
const accountRepository = require('../src/repositories/account.repository');

async function login(email, password) {
  const res = await request(app).post('/auth/login').send({ email, password });
  return res.body;
}

describe('Authorization (RBAC)', () => {
  let mariaAccountId;
  let joaoAccountId;

  beforeEach(async () => {
    await adminService.createDemoData();

    const mariaAccount = await accountRepository.findByUserId(
      (await require('../src/repositories/user.repository').findByEmail('maria.silva@qabank.com')).id,
    );
    const joaoAccount = await accountRepository.findByUserId(
      (await require('../src/repositories/user.repository').findByEmail('joao.santos@qabank.com')).id,
    );

    mariaAccountId = mariaAccount.id;
    joaoAccountId = joaoAccount.id;
  });

  describe('GET /accounts', () => {
    it('CUSTOMER should see only their own account', async () => {
      const { accessToken } = await login('maria.silva@qabank.com', 'Senha@123');

      const res = await request(app)
        .get('/accounts')
        .set('Authorization', `Bearer ${accessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.id).toBe(mariaAccountId);
      expect(res.body.data.balance).toBe(15000);
      expect(Array.isArray(res.body.data)).toBe(false);
    });

    it('should return 401 without token', async () => {
      const res = await request(app).get('/accounts');
      expect(res.status).toBe(401);
      expect(res.body.code).toBe('INVALID_TOKEN');
    });

    it('should return 401 with invalid token', async () => {
      const res = await request(app)
        .get('/accounts')
        .set('Authorization', 'Bearer invalid-token');

      expect(res.status).toBe(401);
      expect(res.body.code).toBe('INVALID_TOKEN');
    });
  });

  describe('GET /accounts/:id', () => {
    it('CUSTOMER accessing own account should return 200', async () => {
      const { accessToken } = await login('maria.silva@qabank.com', 'Senha@123');

      const res = await request(app)
        .get(`/accounts/${mariaAccountId}`)
        .set('Authorization', `Bearer ${accessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.id).toBe(mariaAccountId);
    });

    it('CUSTOMER accessing another account should return 403 ACCESS_DENIED', async () => {
      const { accessToken } = await login('maria.silva@qabank.com', 'Senha@123');

      const res = await request(app)
        .get(`/accounts/${joaoAccountId}`)
        .set('Authorization', `Bearer ${accessToken}`);

      expect(res.status).toBe(403);
      expect(res.body.code).toBe('ACCESS_DENIED');
      expect(res.body.error).toBe('Forbidden');
    });

    it('SUPERVISOR accessing any account should return 200 with masked PII', async () => {
      const { accessToken } = await login('supervisor@qabank.com', 'Super@123');

      const res = await request(app)
        .get(`/accounts/${joaoAccountId}`)
        .set('Authorization', `Bearer ${accessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.holder.email).not.toBe('joao.santos@qabank.com');
      expect(res.body.holder.email).toContain('@');
    });

    it('non-existent account should return 404 ACCOUNT_NOT_FOUND', async () => {
      const { accessToken } = await login('maria.silva@qabank.com', 'Senha@123');

      const res = await request(app)
        .get('/accounts/00000000-0000-0000-0000-000000000000')
        .set('Authorization', `Bearer ${accessToken}`);

      expect(res.status).toBe(404);
      expect(res.body.code).toBe('ACCOUNT_NOT_FOUND');
    });
  });

  describe('GET /admin/accounts', () => {
    it('CUSTOMER should receive 403 INSUFFICIENT_ROLE', async () => {
      const { accessToken } = await login('maria.silva@qabank.com', 'Senha@123');

      const res = await request(app)
        .get('/admin/accounts')
        .set('Authorization', `Bearer ${accessToken}`);

      expect(res.status).toBe(403);
      expect(res.body.code).toBe('INSUFFICIENT_ROLE');
    });

    it('SUPERVISOR should list all accounts with 200', async () => {
      const { accessToken } = await login('supervisor@qabank.com', 'Super@123');

      const res = await request(app)
        .get('/admin/accounts')
        .set('Authorization', `Bearer ${accessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.length).toBeGreaterThan(1);
      expect(res.body.pagination).toBeDefined();
    });

    it('ANALYST should list all accounts with 200', async () => {
      const { accessToken } = await login('analyst@qabank.com', 'Analyst@123');

      const res = await request(app)
        .get('/admin/accounts')
        .set('Authorization', `Bearer ${accessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.length).toBeGreaterThan(1);
    });

    it('ADMIN should list all accounts with 200', async () => {
      const { accessToken } = await login('admin@qabank.com', 'Admin@123');

      const res = await request(app)
        .get('/admin/accounts?page=1&pageSize=10&holder=Maria')
        .set('Authorization', `Bearer ${accessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.length).toBeGreaterThanOrEqual(1);
      expect(res.body.data[0].holder.fullName).toContain('Maria');
    });

    it('should mask third-party PII in admin list', async () => {
      const { accessToken } = await login('admin@qabank.com', 'Admin@123');

      const res = await request(app)
        .get('/admin/accounts')
        .set('Authorization', `Bearer ${accessToken}`);

      const mariaEntry = res.body.data.find((a) => a.holder?.fullName === 'Maria Silva');
      expect(mariaEntry.holder.email).not.toBe('maria.silva@qabank.com');
    });

    it('should return 401 without token', async () => {
      const res = await request(app).get('/admin/accounts');
      expect(res.status).toBe(401);
    });
  });

  describe('Admin destructive operations', () => {
    it('CUSTOMER cannot reset database', async () => {
      const { accessToken } = await login('maria.silva@qabank.com', 'Senha@123');

      const res = await request(app)
        .post('/admin/reset-database')
        .set('Authorization', `Bearer ${accessToken}`);

      expect(res.status).toBe(403);
      expect(res.body.code).toBe('INSUFFICIENT_ROLE');
    });

    it('SUPERVISOR cannot reset database', async () => {
      const { accessToken } = await login('supervisor@qabank.com', 'Super@123');

      const res = await request(app)
        .post('/admin/reset-database')
        .set('Authorization', `Bearer ${accessToken}`);

      expect(res.status).toBe(403);
    });

    it('ADMIN can reset database', async () => {
      const { accessToken } = await login('admin@qabank.com', 'Admin@123');

      const res = await request(app)
        .post('/admin/reset-database')
        .set('Authorization', `Bearer ${accessToken}`);

      expect(res.status).toBe(200);
    });
  });

  describe('CUSTOMER-only financial endpoints', () => {
    it('SUPERVISOR cannot access PIX transfer', async () => {
      const { accessToken, mfaToken } = await login('supervisor@qabank.com', 'Super@123');

      const res = await request(app)
        .post('/pix/transfer')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          pixKey: 'maria.silva@qabank.com',
          amount: 10,
          mfaToken,
        });

      expect(res.status).toBe(403);
      expect(res.body.code).toBe('INSUFFICIENT_ROLE');
    });
  });
});
