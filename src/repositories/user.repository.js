const prisma = require('../database/prisma');

const userRepository = {
  findById(id) {
    return prisma.user.findUnique({
      where: { id },
      include: { account: true },
    });
  },

  findByEmail(email) {
    return prisma.user.findUnique({
      where: { email },
      include: { account: true },
    });
  },

  findByCpf(cpf) {
    return prisma.user.findUnique({ where: { cpf } });
  },

  create(data) {
    return prisma.user.create({ data, include: { account: true } });
  },

  update(id, data) {
    return prisma.user.update({ where: { id }, data });
  },
};

module.exports = userRepository;
