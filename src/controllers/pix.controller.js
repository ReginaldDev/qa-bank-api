const pixService = require('../services/pix.service');

const pixController = {
  async transfer(req, res, next) {
    try {
      const result = await pixService.initiateTransfer(
        req.userId,
        req.body,
        req.idempotencyKey,
      );
      res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  },

  async confirm(req, res, next) {
    try {
      const result = await pixService.confirmTransfer(req.userId, req.body);
      res.json(result);
    } catch (error) {
      next(error);
    }
  },

  async getById(req, res, next) {
    try {
      const result = await pixService.getTransfer(req.userId, req.params.id);
      res.json(result);
    } catch (error) {
      next(error);
    }
  },

  async history(req, res, next) {
    try {
      const { page, limit } = req.query;
      const result = await pixService.getHistory(req.userId, { page, limit });
      res.json(result);
    } catch (error) {
      next(error);
    }
  },
};

module.exports = pixController;
