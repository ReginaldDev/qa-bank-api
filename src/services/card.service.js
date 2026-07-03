const cardRepository = require('../repositories/card.repository');
const accountRepository = require('../repositories/account.repository');
const { AppError } = require('../utils/errors');
const { maskCardNumber } = require('../utils/idGenerator');

const cardService = {
  async getCards(userId) {
    const account = await accountRepository.findByUserId(userId);
    if (!account) throw new AppError('INVALID_ACCOUNT');

    const cards = await cardRepository.findByAccountId(account.id);
    return cards.map((c) => ({
      id: c.id,
      cardNumber: maskCardNumber(c.cardNumber),
      cardBrand: c.cardBrand,
      cardType: c.cardType,
      holderName: c.holderName,
      expirationDate: c.expirationDate,
      status: c.status,
      createdAt: c.createdAt,
    }));
  },

  async blockCard(userId, cardId) {
    return this._updateCardStatus(userId, cardId, 'BLOCKED');
  },

  async unblockCard(userId, cardId) {
    return this._updateCardStatus(userId, cardId, 'ACTIVE');
  },

  async _updateCardStatus(userId, cardId, status) {
    const account = await accountRepository.findByUserId(userId);
    if (!account) throw new AppError('INVALID_ACCOUNT');

    const card = await cardRepository.findById(cardId);
    if (!card || card.accountId !== account.id) {
      throw new AppError('NOT_FOUND', 'Card not found.');
    }

    const updated = await cardRepository.updateStatus(cardId, status);
    return {
      id: updated.id,
      cardNumber: maskCardNumber(updated.cardNumber),
      status: updated.status,
      message: `Card ${status === 'BLOCKED' ? 'blocked' : 'unblocked'} successfully.`,
    };
  },

  async isCardBlocked(userId) {
    const account = await accountRepository.findByUserId(userId);
    if (!account) return false;
    const cards = await cardRepository.findByAccountId(account.id);
    return cards.every((c) => c.status === 'BLOCKED');
  },
};

module.exports = cardService;
