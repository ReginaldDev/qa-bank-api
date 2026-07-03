const accountRepository = require('../repositories/account.repository');
const { AppError } = require('../utils/errors');
const { assertAccountAccess } = require('../utils/accessControl');
const { shouldResetDailyLimit } = require('../utils/dateUtils');
const { formatCurrency } = require('../utils/idGenerator');
const {
  toCustomerAccountDto,
  toAccountDetailDto,
  toAdminAccountDto,
} = require('../models/account.dto');
const config = require('../config');

const accountService = {
  async getOwnAccount(userId) {
    const account = await accountRepository.findByUserId(userId);
    if (!account) throw new AppError('ACCOUNT_NOT_FOUND');
    return toCustomerAccountDto(account);
  },

  async getAccountById(id, requester) {
    const account = await accountRepository.findById(id);
    assertAccountAccess(account, requester);
    return toAccountDetailDto(account, requester);
  },

  async getAllAccounts(filters) {
    const { page = 1, pageSize = 20, status, holder, sortBy, sortOrder } = filters;

    const result = await accountRepository.findAllPaginated({
      page: parseInt(page, 10) || 1,
      pageSize: parseInt(pageSize, 10) || 20,
      status,
      holder,
      sortBy,
      sortOrder,
    });

    return {
      data: result.data.map((acc) => toAdminAccountDto(acc)),
      pagination: {
        page: result.page,
        pageSize: result.pageSize,
        total: result.total,
        totalPages: Math.ceil(result.total / result.pageSize),
      },
    };
  },

  async getBalance(userId) {
    const account = await accountRepository.findByUserId(userId);
    if (!account) throw new AppError('ACCOUNT_NOT_FOUND');
    await this._resetDailyLimitIfNeeded(account);

    return {
      accountId: account.id,
      accountNumber: account.accountNumber,
      branch: account.branch,
      balance: formatCurrency(account.balance),
      currency: config.bank.currency,
      updatedAt: account.updatedAt,
    };
  },

  async getLimits(userId) {
    const account = await accountRepository.findByUserId(userId);
    if (!account) throw new AppError('ACCOUNT_NOT_FOUND');
    await this._resetDailyLimitIfNeeded(account);

    const refreshed = await accountRepository.findByUserId(userId);

    return {
      accountId: refreshed.id,
      dailyLimit: formatCurrency(refreshed.dailyLimit),
      dailyUsed: formatCurrency(refreshed.dailyUsed),
      dailyRemaining: formatCurrency(refreshed.dailyLimit - refreshed.dailyUsed),
      currency: config.bank.currency,
    };
  },

  async updateLimits(userId, dailyLimit) {
    const account = await accountRepository.findByUserId(userId);
    if (!account) throw new AppError('ACCOUNT_NOT_FOUND');
    if (account.status === 'BLOCKED') throw new AppError('ACCOUNT_BLOCKED');

    if (dailyLimit < 100 || dailyLimit > 50000) {
      throw new AppError('VALIDATION_ERROR', 'Daily limit must be between 100 and 50000.');
    }

    const updated = await accountRepository.update(account.id, { dailyLimit });
    return {
      accountId: updated.id,
      dailyLimit: formatCurrency(updated.dailyLimit),
      currency: config.bank.currency,
    };
  },

  async getAccountForTransfer(userId) {
    const account = await accountRepository.findByUserId(userId);
    if (!account) throw new AppError('ACCOUNT_NOT_FOUND');
    if (account.status === 'BLOCKED') throw new AppError('ACCOUNT_BLOCKED');
    await this._resetDailyLimitIfNeeded(account);
    return accountRepository.findByUserId(userId);
  },

  async _resetDailyLimitIfNeeded(account) {
    if (shouldResetDailyLimit(account.dailyResetAt)) {
      await accountRepository.update(account.id, {
        dailyUsed: 0,
        dailyResetAt: new Date(),
      });
    }
  },
};

module.exports = accountService;
