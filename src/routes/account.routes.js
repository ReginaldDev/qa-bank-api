const express = require('express');
const accountController = require('../controllers/account.controller');
const { authenticate } = require('../middlewares/auth.middleware');
const { authorize } = require('../middlewares/authorize.middleware');
const { deviceCheck } = require('../middlewares/device.middleware');
const { updateLimitsValidation } = require('./validators');
const { ROLES } = require('../config/roles');

const router = express.Router();

router.use(authenticate, deviceCheck);

/**
 * @swagger
 * /accounts:
 *   get:
 *     tags: [Accounts]
 *     summary: Returns authenticated customer account
 *     description: Returns only the account belonging to the authenticated user. Never exposes third-party accounts.
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Authenticated user account
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   $ref: '#/components/schemas/CustomerAccount'
 *             example:
 *               data:
 *                 id: "uuid"
 *                 accountNumber: "12345-678901"
 *                 branch: "0001"
 *                 balance: 15000
 *                 dailyLimit: 5000
 *                 status: "ACTIVE"
 *                 currency: "BRL"
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 */
router.get('/', accountController.getOwn);

/**
 * @swagger
 * /accounts/balance:
 *   get:
 *     tags: [Accounts]
 *     summary: Get current account balance
 *     description: CUSTOMER role only.
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Account balance
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/BalanceResponse'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 */
router.get('/balance', authorize([ROLES.CUSTOMER]), accountController.balance);

/**
 * @swagger
 * /accounts/limits:
 *   get:
 *     tags: [Accounts]
 *     summary: Get daily transfer limits
 *     description: CUSTOMER role only.
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Transfer limits
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 */
router.get('/limits', authorize([ROLES.CUSTOMER]), accountController.limits);

/**
 * @swagger
 * /accounts/limits:
 *   patch:
 *     tags: [Accounts]
 *     summary: Update daily transfer limit
 *     description: CUSTOMER role only.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [dailyLimit]
 *             properties:
 *               dailyLimit:
 *                 type: number
 *                 example: 10000
 *     responses:
 *       200:
 *         description: Limit updated
 *       400:
 *         $ref: '#/components/responses/BusinessError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 */
router.patch(
  '/limits',
  authorize([ROLES.CUSTOMER]),
  updateLimitsValidation,
  accountController.updateLimits,
);

/**
 * @swagger
 * /accounts/{id}:
 *   get:
 *     tags: [Accounts]
 *     summary: Get account by ID
 *     description: |
 *       CUSTOMER can only access their own account (403 otherwise).
 *       ADMIN, ANALYST and SUPERVISOR can access any account.
 *       Third-party PII is masked for privileged roles.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Account details
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 */
router.get('/:id', accountController.getById);

module.exports = router;
