const prisma = require('../database/prisma');

const cardRepository = {
  findByAccountId(accountId) {
    return prisma.card.findMany({ where: { accountId } });
  },

  findById(id) {
    return prisma.card.findUnique({ where: { id } });
  },

  create(data) {
    return prisma.card.create({ data });
  },

  updateStatus(id, status) {
    return prisma.card.update({ where: { id }, data: { status } });
  },
};

module.exports = cardRepository;
