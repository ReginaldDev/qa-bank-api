const accountService = require('../services/account.service');

const accountController = {
  async getOwn(req, res, next) {
    try {
      const result = await accountService.getOwnAccount(req.userId);
      res.json({ data: result });
    } catch (error) {
      next(error);
    }
  },

  async getById(req, res, next) {
    try {
      const result = await accountService.getAccountById(req.params.id, req.user);
      res.json(result);
    } catch (error) {
      next(error);
    }
  },

  async balance(req, res, next) {
    try {
      const result = await accountService.getBalance(req.userId);
      res.json(result);
    } catch (error) {
      next(error);
    }
  },

  async limits(req, res, next) {
    try {
      const result = await accountService.getLimits(req.userId);
      res.json(result);
    } catch (error) {
      next(error);
    }
  },

  async updateLimits(req, res, next) {
    try {
      const result = await accountService.updateLimits(req.userId, req.body.dailyLimit);
      res.json(result);
    } catch (error) {
      next(error);
    }
  },
};

module.exports = accountController;
