const prisma = require('../database/prisma');

const SAFE_USER_SELECT = {
  id: true,
  fullName: true,
  email: true,
  cpf: true,
  phone: true,
  role: true,
};

const accountRepository = {
  findById(id) {
    return prisma.account.findUnique({
      where: { id },
      include: {
        user: { select: SAFE_USER_SELECT },
        pixKeys: true,
        cards: true,
      },
    });
  },

  findByUserId(userId) {
    return prisma.account.findUnique({
      where: { userId },
      include: {
        user: { select: SAFE_USER_SELECT },
        pixKeys: true,
        cards: true,
      },
    });
  },

  findByAccountNumber(accountNumber) {
    return prisma.account.findUnique({
      where: { accountNumber },
      include: { user: { select: SAFE_USER_SELECT } },
    });
  },

  async findAllPaginated({ page = 1, pageSize = 20, status, holder, sortBy = 'createdAt', sortOrder = 'desc' }) {
    const skip = (page - 1) * pageSize;
    const where = {};

    if (status) {
      where.status = status;
    }

    if (holder) {
      where.user = {
        fullName: { contains: holder },
      };
    }

    const allowedSortFields = ['createdAt', 'balance', 'accountNumber', 'status'];
    const orderField = allowedSortFields.includes(sortBy) ? sortBy : 'createdAt';
    const orderDirection = sortOrder === 'asc' ? 'asc' : 'desc';

    const [data, total] = await Promise.all([
      prisma.account.findMany({
        where,
        skip,
        take: pageSize,
        orderBy: { [orderField]: orderDirection },
        include: { user: { select: SAFE_USER_SELECT } },
      }),
      prisma.account.count({ where }),
    ]);

    return { data, total, page, pageSize };
  },

  create(data) {
    return prisma.account.create({
      data,
      include: { user: { select: SAFE_USER_SELECT } },
    });
  },

  update(id, data) {
    return prisma.account.update({ where: { id }, data });
  },

  updateBalance(id, balance, dailyUsed) {
    return prisma.account.update({
      where: { id },
      data: { balance, dailyUsed },
    });
  },
};

module.exports = accountRepository;
