const notificationRepository = require('../repositories/notification.repository');

const notificationService = {
  async getNotifications(userId, { page, limit }) {
    const notifications = await notificationRepository.findByUserId(userId, { page, limit });
    return {
      data: notifications.map((n) => ({
        id: n.id,
        title: n.title,
        message: n.message,
        type: n.type,
        read: n.read,
        createdAt: n.createdAt,
      })),
      pagination: {
        page: parseInt(page, 10) || 1,
        limit: parseInt(limit, 10) || 20,
      },
    };
  },
};

module.exports = notificationService;
