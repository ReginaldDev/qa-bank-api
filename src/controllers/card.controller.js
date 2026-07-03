const cardService = require('../services/card.service');

const cardController = {
  async list(req, res, next) {
    try {
      const result = await cardService.getCards(req.userId);
      res.json({ data: result });
    } catch (error) {
      next(error);
    }
  },

  async block(req, res, next) {
    try {
      const result = await cardService.blockCard(req.userId, req.body.cardId);
      res.json(result);
    } catch (error) {
      next(error);
    }
  },

  async unblock(req, res, next) {
    try {
      const result = await cardService.unblockCard(req.userId, req.body.cardId);
      res.json(result);
    } catch (error) {
      next(error);
    }
  },
};

module.exports = cardController;
