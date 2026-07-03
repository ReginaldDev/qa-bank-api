const prisma = require('../database/prisma');

const notificationRepository = {
  findByUserId(userId, { page = 1, limit = 20 } = {}) {
    const skip = (page - 1) * limit;
    return prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    });
  },

  create(data) {
    return prisma.notification.create({ data });
  },

  markAsRead(id) {
    return prisma.notification.update({
      where: { id },
      data: { read: true },
    });
  },
};

module.exports = notificationRepository;
