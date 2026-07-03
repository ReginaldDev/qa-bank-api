const { validationResult } = require('express-validator');
const { AppError } = require('./errors');

function validateRequest(req, _res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const details = errors.array().map((e) => ({
      field: e.path,
      message: e.msg,
    }));
    return next(new AppError('VALIDATION_ERROR', 'Request validation failed.', details));
  }
  next();
}

module.exports = { validateRequest };
