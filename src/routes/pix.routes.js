const express = require('express');
const pixController = require('../controllers/pix.controller');
const { authenticate } = require('../middlewares/auth.middleware');
const { authorize } = require('../middlewares/authorize.middleware');
const { deviceCheck } = require('../middlewares/device.middleware');
const { idempotencyMiddleware } = require('../middlewares/idempotency.middleware');
const { pixTransferValidation, pixConfirmValidation } = require('./validators');
const { ROLES } = require('../config/roles');

const router = express.Router();

router.use(authenticate, deviceCheck, authorize([ROLES.CUSTOMER]));

/**
 * @swagger
 * /pix/transfer:
 *   post:
 *     tags: [PIX]
 *     summary: Initiate a PIX transfer
 *     description: Creates a pending PIX transfer. Requires MFA token and Idempotency-Key header.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/IdempotencyKey'
 *       - $ref: '#/components/parameters/CorrelationId'
 *       - $ref: '#/components/parameters/DeviceId'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/PixTransferRequest'
 *           example:
 *             pixKey: joao.santos@qabank.com
 *             amount: 150.75
 *             description: Pagamento almoço
 *             mfaToken: "123456"
 *     responses:
 *       201:
 *         description: Transfer initiated
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/PixTransferResponse'
 *       400:
 *         $ref: '#/components/responses/BusinessError'
 *       409:
 *         description: Duplicate transaction
 */
router.post('/transfer', idempotencyMiddleware, pixTransferValidation, pixController.transfer);

/**
 * @swagger
 * /pix/confirm:
 *   post:
 *     tags: [PIX]
 *     summary: Confirm a pending PIX transfer
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/PixConfirmRequest'
 *     responses:
 *       200:
 *         description: Transfer confirmed
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/PixTransferResponse'
 */
router.post('/confirm', pixConfirmValidation, pixController.confirm);

/**
 * @swagger
 * /pix/history:
 *   get:
 *     tags: [PIX]
 *     summary: Get PIX transfer history
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *     responses:
 *       200:
 *         description: Transfer history
 */
router.get('/history', pixController.history);

/**
 * @swagger
 * /pix/{id}:
 *   get:
 *     tags: [PIX]
 *     summary: Get PIX transfer by ID or transaction ID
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
 *         description: Transfer details
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 */
router.get('/:id', pixController.getById);

module.exports = router;
