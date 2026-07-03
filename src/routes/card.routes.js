const express = require('express');
const cardController = require('../controllers/card.controller');
const { authenticate } = require('../middlewares/auth.middleware');
const { authorize } = require('../middlewares/authorize.middleware');
const { cardActionValidation } = require('./validators');
const { ROLES } = require('../config/roles');

const router = express.Router();

router.use(authenticate, authorize([ROLES.CUSTOMER]));

/**
 * @swagger
 * /cards:
 *   get:
 *     tags: [Cards]
 *     summary: List user cards
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of cards
 */
router.get('/', cardController.list);

/**
 * @swagger
 * /cards/block:
 *   patch:
 *     tags: [Cards]
 *     summary: Block a card
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [cardId]
 *             properties:
 *               cardId:
 *                 type: string
 *     responses:
 *       200:
 *         description: Card blocked
 */
router.patch('/block', cardActionValidation, cardController.block);

/**
 * @swagger
 * /cards/unblock:
 *   patch:
 *     tags: [Cards]
 *     summary: Unblock a card
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [cardId]
 *             properties:
 *               cardId:
 *                 type: string
 *     responses:
 *       200:
 *         description: Card unblocked
 */
router.patch('/unblock', cardActionValidation, cardController.unblock);

module.exports = router;
