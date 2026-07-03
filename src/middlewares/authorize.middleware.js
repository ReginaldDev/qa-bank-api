const { AppError } = require('../utils/errors');

/**
 * RBAC middleware — restricts route access to specified roles.
 * Must be used after authenticate middleware.
 *
 * @param {string[]} allowedRoles - e.g. ['ADMIN'], ['ADMIN', 'ANALYST']
 */
function authorize(allowedRoles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new AppError('UNAUTHORIZED'));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(new AppError('INSUFFICIENT_ROLE'));
    }

    next();
  };
}

module.exports = { authorize };
