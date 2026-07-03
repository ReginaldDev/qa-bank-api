const { request, app } = require('./setup');
const adminService = require('../src/services/admin.service');

describe('Health Check', () => {
  it('GET /health should return UP status', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('UP');
    expect(res.body.service).toBe('qa-bank-api');
  });
});

describe('Authentication', () => {
  beforeEach(async () => {
    await adminService.createDemoData();
  });

  it('POST /auth/login should authenticate demo user', async () => {
    const res = await request(app).post('/auth/login').send({
      email: 'maria.silva@qabank.com',
      password: 'Senha@123',
    });

    expect(res.status).toBe(200);
    expect(res.body.accessToken).toBeDefined();
    expect(res.body.refreshToken).toBeDefined();
    expect(res.body.mfaToken).toBeDefined();
  });

  it('POST /auth/login should reject invalid credentials', async () => {
    const res = await request(app).post('/auth/login').send({
      email: 'maria.silva@qabank.com',
      password: 'wrong',
    });

    expect(res.status).toBe(401);
    expect(res.body.code).toBe('INVALID_CREDENTIALS');
  });

  it('GET /auth/profile should return user profile', async () => {
    const login = await request(app).post('/auth/login').send({
      email: 'maria.silva@qabank.com',
      password: 'Senha@123',
    });

    const res = await request(app)
      .get('/auth/profile')
      .set('Authorization', `Bearer ${login.body.accessToken}`);

    expect(res.status).toBe(200);
    expect(res.body.email).toBe('maria.silva@qabank.com');
    expect(res.body.account).toBeDefined();
  });
});

describe('Accounts', () => {
  let token;

  beforeEach(async () => {
    await adminService.createDemoData();
    const login = await request(app).post('/auth/login').send({
      email: 'maria.silva@qabank.com',
      password: 'Senha@123',
    });
    token = login.body.accessToken;
  });

  it('GET /accounts/balance should return balance', async () => {
    const res = await request(app)
      .get('/accounts/balance')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.balance).toBe(15000);
    expect(res.body.currency).toBe('BRL');
  });
});

describe('PIX Transfer', () => {
  let token;
  let mfaToken;

  beforeEach(async () => {
    await adminService.createDemoData();
    const login = await request(app).post('/auth/login').send({
      email: 'maria.silva@qabank.com',
      password: 'Senha@123',
    });
    token = login.body.accessToken;
    mfaToken = login.body.mfaToken;
  });

  it('POST /pix/transfer should initiate transfer', async () => {
    const res = await request(app)
      .post('/pix/transfer')
      .set('Authorization', `Bearer ${token}`)
      .set('Idempotency-Key', `test-${Date.now()}`)
      .send({
        pixKey: 'joao.santos@qabank.com',
        amount: 100,
        description: 'Test transfer',
        mfaToken,
      });

    expect(res.status).toBe(201);
    expect(res.body.transactionId).toMatch(/^TXN-/);
    expect(res.body.endToEndId).toMatch(/^E/);
    expect(res.body.status).toBe('PENDING');
  });

  it('POST /pix/transfer should reject insufficient funds', async () => {
    const res = await request(app)
      .post('/pix/transfer')
      .set('Authorization', `Bearer ${token}`)
      .send({
        pixKey: 'joao.santos@qabank.com',
        amount: 999999,
        mfaToken,
      });

    expect(res.status).toBe(400);
    expect(res.body.code).toBe('INSUFFICIENT_FUNDS');
  });

  it('POST /pix/transfer should reject zero amount', async () => {
    const res = await request(app)
      .post('/pix/transfer')
      .set('Authorization', `Bearer ${token}`)
      .send({
        pixKey: 'joao.santos@qabank.com',
        amount: 0,
        mfaToken,
      });

    expect(res.status).toBe(400);
  });
});

describe('Admin', () => {
  beforeEach(async () => {
    await adminService.createDemoData();
  });

  it('POST /admin/create-demo-data should create users (ADMIN only)', async () => {
    const login = await request(app).post('/auth/login').send({
      email: 'admin@qabank.com',
      password: 'Admin@123',
    });

    const res = await request(app)
      .post('/admin/create-demo-data')
      .set('Authorization', `Bearer ${login.body.accessToken}`);

    expect(res.status).toBe(201);
    expect(res.body.users.length).toBeGreaterThanOrEqual(7);
  });
});
