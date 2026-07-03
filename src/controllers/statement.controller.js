const statementService = require('../services/statement.service');

const statementController = {
  async list(req, res, next) {
    try {
      const { page, limit, startDate, endDate } = req.query;
      const result = await statementService.getStatement(req.userId, {
        page,
        limit,
        startDate,
        endDate,
      });
      res.json(result);
    } catch (error) {
      next(error);
    }
  },

  async getById(req, res, next) {
    try {
      const result = await statementService.getStatementById(req.userId, req.params.id);
      res.json(result);
    } catch (error) {
      next(error);
    }
  },
};

module.exports = statementController;
