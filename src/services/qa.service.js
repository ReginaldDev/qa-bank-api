const prisma = require('../database/prisma');
const accountRepository = require('../repositories/account.repository');
const tokenRepository = require('../repositories/token.repository');
const authService = require('./auth.service');
const pixService = require('./pix.service');
const { AppError } = require('../utils/errors');
const { addDuration } = require('../utils/dateUtils');
const config = require('../config');

const qaService = {
  async forceInsufficientBalance(userId) {
    const account = await accountRepository.findByUserId(userId);
    if (!account) throw new AppError('INVALID_ACCOUNT');
    await accountRepository.update(account.id, { balance: 0 });
    return { message: 'Balance set to zero.', accountId: account.id };
  },

  async forceTimeout(_req, res) {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(res.status(200).json({ message: 'Delayed response after 5 seconds.' }));
      }, 5000);
    });
  },

  async forceInternalError() {
    throw new AppError('INTERNAL_ERROR', 'Simulated internal server error for QA testing.');
  },

  async expireToken(userId) {
    await tokenRepository.revokeAllUserTokens(userId);
    return { message: 'All refresh tokens revoked for user.' };
  },

  async expireSession(userId) {
    await tokenRepository.revokeAllUserTokens(userId);
    await prisma.mfaToken.updateMany({
      where: { userId, used: false },
      data: { used: true },
    });
    return { message: 'Session expired for user.' };
  },

  async createTestUser({ email, password, fullName, cpf, balance }) {
    const result = await authService.register({
      email: email || `test.${Date.now()}@qabank.com`,
      password: password || 'Test@123',
      fullName: fullName || 'Test User',
      cpf: cpf || String(Math.floor(10000000000 + Math.random() * 90000000000)),
      phone: '11900000000',
    });

    if (balance !== undefined) {
      const account = await accountRepository.findByUserId(result.user.id);
      await accountRepository.update(account.id, { balance });
    }

    return result;
  },

  async generateDuplicateTransaction(userId, idempotencyKey) {
    const account = await accountRepository.findByUserId(userId);
    if (!account) throw new AppError('INVALID_ACCOUNT');

    const pixKeys = await prisma.pixKey.findMany({
      where: { NOT: { accountId: account.id }, status: 'ACTIVE' },
      take: 1,
    });

    if (!pixKeys.length) throw new AppError('VALIDATION_ERROR', 'No receiver PIX key available.');

    const mfaToken = await prisma.mfaToken.create({
      data: {
        userId,
        token: '123456',
        expiresAt: addDuration(new Date(), config.jwt.mfaExpiresIn),
      },
    });

    const transfer = await pixService.initiateTransfer(
      userId,
      { pixKey: pixKeys[0].keyValue, amount: 10, description: 'QA duplicate test', mfaToken: mfaToken.token },
      idempotencyKey || `qa-dup-${Date.now()}`,
    );

    return {
      message: 'Transaction created. Replay with same Idempotency-Key to test duplicate.',
      transfer,
      idempotencyKey: idempotencyKey || transfer.idempotencyKey,
    };
  },

  async getMfaToken(userId) {
    const token = await prisma.mfaToken.create({
      data: {
        userId,
        token: String(Math.floor(100000 + Math.random() * 900000)),
        expiresAt: addDuration(new Date(), config.jwt.mfaExpiresIn),
      },
    });
    return { mfaToken: token.token, expiresAt: token.expiresAt };
  },
};

module.exports = qaService;
