const qaService = require('../services/qa.service');

const qaController = {
  async forceInsufficientBalance(req, res, next) {
    try {
      const userId = req.body.userId || req.userId;
      const result = await qaService.forceInsufficientBalance(userId);
      res.json(result);
    } catch (error) {
      next(error);
    }
  },

  async forceTimeout(req, res, next) {
    try {
      await qaService.forceTimeout(req, res);
    } catch (error) {
      next(error);
    }
  },

  async forceInternalError(req, res, next) {
    try {
      await qaService.forceInternalError();
    } catch (error) {
      next(error);
    }
  },

  async expireToken(req, res, next) {
    try {
      const userId = req.body.userId || req.userId;
      const result = await qaService.expireToken(userId);
      res.json(result);
    } catch (error) {
      next(error);
    }
  },

  async expireSession(req, res, next) {
    try {
      const userId = req.body.userId || req.userId;
      const result = await qaService.expireSession(userId);
      res.json(result);
    } catch (error) {
      next(error);
    }
  },

  async createTestUser(req, res, next) {
    try {
      const result = await qaService.createTestUser(req.body);
      res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  },

  async generateDuplicateTransaction(req, res, next) {
    try {
      const result = await qaService.generateDuplicateTransaction(
        req.userId,
        req.headers['idempotency-key'],
      );
      res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  },

  async getMfaToken(req, res, next) {
    try {
      const result = await qaService.getMfaToken(req.userId);
      res.json(result);
    } catch (error) {
      next(error);
    }
  },
};

module.exports = qaController;
