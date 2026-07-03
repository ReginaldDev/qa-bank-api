const prisma = require('../database/prisma');

const pixKeyRepository = {
  findById(id) {
    return prisma.pixKey.findUnique({
      where: { id },
      include: { account: { include: { user: true } } },
    });
  },

  findByKeyValue(keyValue) {
    return prisma.pixKey.findUnique({
      where: { keyValue },
      include: { account: { include: { user: true } } },
    });
  },

  findByAccountId(accountId) {
    return prisma.pixKey.findMany({
      where: { accountId, status: 'ACTIVE' },
    });
  },

  create(data) {
    return prisma.pixKey.create({ data });
  },

  delete(id) {
    return prisma.pixKey.update({
      where: { id },
      data: { status: 'INACTIVE' },
    });
  },
};

module.exports = pixKeyRepository;
