const adminService = require('../services/admin.service');
const accountService = require('../services/account.service');

const adminController = {
  async listAccounts(req, res, next) {
    try {
      const { page, pageSize, status, holder, sortBy, sortOrder } = req.query;
      const result = await accountService.getAllAccounts({
        page,
        pageSize,
        status,
        holder,
        sortBy,
        sortOrder,
      });
      res.json(result);
    } catch (error) {
      next(error);
    }
  },

  async resetDatabase(req, res, next) {
    try {
      const result = await adminService.resetDatabase();
      res.json(result);
    } catch (error) {
      next(error);
    }
  },

  async createDemoData(req, res, next) {
    try {
      const result = await adminService.createDemoData();
      res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  },
};

module.exports = adminController;
