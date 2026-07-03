const pixKeyService = require('../services/pixKey.service');

const pixKeyController = {
  async create(req, res, next) {
    try {
      const result = await pixKeyService.createKey(req.userId, req.body);
      res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  },

  async list(req, res, next) {
    try {
      const result = await pixKeyService.getKeys(req.userId);
      res.json({ data: result });
    } catch (error) {
      next(error);
    }
  },

  async remove(req, res, next) {
    try {
      const result = await pixKeyService.deleteKey(req.userId, req.params.id);
      res.json(result);
    } catch (error) {
      next(error);
    }
  },
};

module.exports = pixKeyController;
