const config = require('../config');
const { AppError } = require('../utils/errors');

function qaModeOnly(req, res, next) {
  if (!config.qaMode) {
    return next(new AppError('NOT_FOUND', 'Endpoint not available.'));
  }
  next();
}

function adminAuth(req, res, next) {
  const adminSecret = req.headers['x-admin-secret'];
  if (!adminSecret || adminSecret !== config.adminSecret) {
    return next(new AppError('ADMIN_UNAUTHORIZED'));
  }
  next();
}

module.exports = { qaModeOnly, adminAuth };
