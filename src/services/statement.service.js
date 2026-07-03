const statementRepository = require('../repositories/statement.repository');
const accountRepository = require('../repositories/account.repository');
const { AppError } = require('../utils/errors');
const config = require('../config');

const statementService = {
  async getStatement(userId, { page, limit, startDate, endDate }) {
    const account = await accountRepository.findByUserId(userId);
    if (!account) throw new AppError('INVALID_ACCOUNT');

    const statements = await statementRepository.findByAccountId(account.id, {
      page,
      limit,
      startDate,
      endDate,
    });

    const total = await statementRepository.countByAccountId(account.id, {
      startDate,
      endDate,
    });

    return {
      accountId: account.id,
      accountNumber: account.accountNumber,
      currentBalance: account.balance,
      currency: config.bank.currency,
      data: statements.map((s) => ({
        id: s.id,
        transactionId: s.transactionId,
        type: s.type,
        amount: s.amount,
        balanceAfter: s.balanceAfter,
        description: s.description,
        createdAt: s.createdAt,
      })),
      pagination: {
        page: parseInt(page, 10) || 1,
        limit: parseInt(limit, 10) || 20,
        total,
        totalPages: Math.ceil(total / (parseInt(limit, 10) || 20)),
      },
    };
  },

  async getStatementById(userId, id) {
    const statement = await statementRepository.findById(id);
    if (!statement) throw new AppError('NOT_FOUND');

    const account = await accountRepository.findByUserId(userId);
    if (!account || statement.accountId !== account.id) {
      throw new AppError('FORBIDDEN');
    }

    return {
      id: statement.id,
      transactionId: statement.transactionId,
      type: statement.type,
      amount: statement.amount,
      balanceAfter: statement.balanceAfter,
      description: statement.description,
      createdAt: statement.createdAt,
    };
  },
};

module.exports = statementService;
