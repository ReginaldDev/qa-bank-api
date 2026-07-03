const prisma = require('../database/prisma');

const pixRepository = {
  findById(id) {
    return prisma.pixTransfer.findUnique({
      where: { id },
      include: {
        senderAccount: { include: { user: true } },
        receiverAccount: { include: { user: true } },
      },
    });
  },

  findByTransactionId(transactionId) {
    return prisma.pixTransfer.findUnique({
      where: { transactionId },
      include: {
        senderAccount: { include: { user: true } },
        receiverAccount: { include: { user: true } },
      },
    });
  },

  findByIdempotencyKey(idempotencyKey) {
    return prisma.pixTransfer.findUnique({
      where: { idempotencyKey },
      include: {
        senderAccount: { include: { user: true } },
        receiverAccount: { include: { user: true } },
      },
    });
  },

  findByAccountId(accountId, { page = 1, limit = 20 } = {}) {
    const skip = (page - 1) * limit;
    return prisma.pixTransfer.findMany({
      where: {
        OR: [{ senderAccountId: accountId }, { receiverAccountId: accountId }],
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
      include: {
        senderAccount: { include: { user: true } },
        receiverAccount: { include: { user: true } },
      },
    });
  },

  countByAccountId(accountId) {
    return prisma.pixTransfer.count({
      where: {
        OR: [{ senderAccountId: accountId }, { receiverAccountId: accountId }],
      },
    });
  },

  create(data) {
    return prisma.pixTransfer.create({
      data,
      include: {
        senderAccount: { include: { user: true } },
        receiverAccount: { include: { user: true } },
      },
    });
  },

  update(id, data) {
    return prisma.pixTransfer.update({
      where: { id },
      data,
      include: {
        senderAccount: { include: { user: true } },
        receiverAccount: { include: { user: true } },
      },
    });
  },
};

module.exports = pixRepository;
