const notificationService = require('../services/notification.service');

const notificationController = {
  async list(req, res, next) {
    try {
      const { page, limit } = req.query;
      const result = await notificationService.getNotifications(req.userId, { page, limit });
      res.json(result);
    } catch (error) {
      next(error);
    }
  },
};

module.exports = notificationController;
