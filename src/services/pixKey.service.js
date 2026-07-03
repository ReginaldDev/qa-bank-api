const pixKeyRepository = require('../repositories/pixKey.repository');
const accountRepository = require('../repositories/account.repository');
const { AppError } = require('../utils/errors');

const pixKeyService = {
  async createKey(userId, { keyType, keyValue }) {
    const account = await accountRepository.findByUserId(userId);
    if (!account) throw new AppError('INVALID_ACCOUNT');
    if (account.status === 'BLOCKED') throw new AppError('ACCOUNT_BLOCKED');

    const existing = await pixKeyRepository.findByKeyValue(keyValue);
    if (existing && existing.status === 'ACTIVE') {
      throw new AppError('PIX_KEY_ALREADY_EXISTS');
    }

    const validTypes = ['CPF', 'EMAIL', 'PHONE', 'RANDOM'];
    if (!validTypes.includes(keyType)) {
      throw new AppError('VALIDATION_ERROR', `Key type must be one of: ${validTypes.join(', ')}`);
    }

    if (keyType === 'CPF' && keyValue !== account.user.cpf) {
      throw new AppError('VALIDATION_ERROR', 'CPF key must match account holder CPF.');
    }

    if (keyType === 'EMAIL' && keyValue !== account.user.email) {
      throw new AppError('VALIDATION_ERROR', 'Email key must match account holder email.');
    }

    const key = await pixKeyRepository.create({
      accountId: account.id,
      keyType,
      keyValue,
    });

    return {
      id: key.id,
      keyType: key.keyType,
      keyValue: key.keyValue,
      status: key.status,
      createdAt: key.createdAt,
    };
  },

  async getKeys(userId) {
    const account = await accountRepository.findByUserId(userId);
    if (!account) throw new AppError('INVALID_ACCOUNT');

    const keys = await pixKeyRepository.findByAccountId(account.id);
    return keys.map((k) => ({
      id: k.id,
      keyType: k.keyType,
      keyValue: k.keyValue,
      status: k.status,
      createdAt: k.createdAt,
    }));
  },

  async deleteKey(userId, keyId) {
    const account = await accountRepository.findByUserId(userId);
    if (!account) throw new AppError('INVALID_ACCOUNT');

    const key = await pixKeyRepository.findById(keyId);
    if (!key || key.accountId !== account.id) {
      throw new AppError('PIX_KEY_NOT_FOUND');
    }

    await pixKeyRepository.delete(keyId);
    return { message: 'PIX key removed successfully.' };
  },
};

module.exports = pixKeyService;
