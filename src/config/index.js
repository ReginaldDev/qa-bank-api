require('dotenv').config();

const config = {
  port: parseInt(process.env.PORT, 10) || 3000,
  nodeEnv: process.env.NODE_ENV || 'development',
  databaseUrl: process.env.DATABASE_URL || 'file:./dev.db',
  jwt: {
    secret: process.env.JWT_SECRET || 'dev-secret',
    expiresIn: process.env.JWT_EXPIRES_IN || '1h',
    refreshExpiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN || '7d',
    mfaExpiresIn: process.env.MFA_TOKEN_EXPIRES_IN || '60s',
  },
  qaMode: process.env.QA_MODE === 'true',
  adminSecret: process.env.ADMIN_SECRET || 'qa-bank-admin-secret',
  bank: {
    defaultDailyLimit: 5000,
    currency: 'BRL',
    branch: '0001',
  },
};

module.exports = config;
