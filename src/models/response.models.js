/**
 * Response DTO mappers for consistent API output
 */

function mapUserProfile(user, account) {
  return {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    cpf: user.cpf,
    phone: user.phone,
    role: user.role,
    account: account
      ? {
          id: account.id,
          accountNumber: account.accountNumber,
          branch: account.branch,
          balance: account.balance,
          status: account.status,
        }
      : null,
    createdAt: user.createdAt,
  };
}

function mapPixTransfer(transfer) {
  return {
    transactionId: transfer.transactionId,
    endToEndId: transfer.endToEndId,
    status: transfer.status,
    amount: transfer.amount,
    currency: transfer.currency,
    authorizationCode: transfer.authorizationCode,
    receiptAvailable: transfer.receiptAvailable,
    createdAt: transfer.createdAt,
  };
}

module.exports = { mapUserProfile, mapPixTransfer };
