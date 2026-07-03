const { isPrivilegedRole } = require('../config/roles');
const { AppError } = require('./errors');

function assertAccountAccess(account, requester) {
  if (!account) {
    throw new AppError('ACCOUNT_NOT_FOUND');
  }

  const isOwner = account.userId === requester.id;

  if (isOwner || isPrivilegedRole(requester.role)) {
    return { isOwner, isPrivileged: isPrivilegedRole(requester.role) };
  }

  throw new AppError('ACCESS_DENIED');
}

function canAccessAccount(account, requester) {
  if (!account) return false;
  return account.userId === requester.id || isPrivilegedRole(requester.role);
}

module.exports = {
  assertAccountAccess,
  canAccessAccount,
};
