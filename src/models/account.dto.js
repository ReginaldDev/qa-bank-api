const config = require('../config');
const { formatCurrency } = require('../utils/idGenerator');
const { maskHolder } = require('../utils/privacy');

function toCustomerAccountDto(account) {
  return {
    id: account.id,
    accountNumber: account.accountNumber,
    branch: account.branch,
    balance: formatCurrency(account.balance),
    dailyLimit: formatCurrency(account.dailyLimit),
    status: account.status,
    currency: config.bank.currency,
    createdAt: account.createdAt,
  };
}

function toAccountDetailDto(account, requester) {
  const isOwner = account.userId === requester.id;
  const dto = {
    ...toCustomerAccountDto(account),
  };

  if (account.user) {
    dto.holder = maskHolder(account.user, { isOwner });
  }

  return dto;
}

function toAdminAccountDto(account) {
  return {
    ...toCustomerAccountDto(account),
    holder: account.user
      ? maskHolder(account.user, { isOwner: false })
      : undefined,
  };
}

module.exports = {
  toCustomerAccountDto,
  toAccountDetailDto,
  toAdminAccountDto,
};
