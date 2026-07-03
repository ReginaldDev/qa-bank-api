const prisma = require('../database/prisma');

const statementRepository = {
  findById(id) {
    return prisma.statement.findUnique({
      where: { id },
      include: { account: true },
    });
  },

  findByAccountId(accountId, { page = 1, limit = 20, startDate, endDate } = {}) {
    const skip = (page - 1) * limit;
    const where = { accountId };

    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = new Date(startDate);
      if (endDate) where.createdAt.lte = new Date(endDate);
    }

    return prisma.statement.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    });
  },

  countByAccountId(accountId, { startDate, endDate } = {}) {
    const where = { accountId };
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = new Date(startDate);
      if (endDate) where.createdAt.lte = new Date(endDate);
    }
    return prisma.statement.count({ where });
  },

  create(data) {
    return prisma.statement.create({ data });
  },
};

module.exports = statementRepository;
