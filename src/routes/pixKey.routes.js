const express = require('express');
const pixKeyController = require('../controllers/pixKey.controller');
const { authenticate } = require('../middlewares/auth.middleware');
const { authorize } = require('../middlewares/authorize.middleware');
const { pixKeyValidation } = require('./validators');
const { ROLES } = require('../config/roles');

const router = express.Router();

router.use(authenticate, authorize([ROLES.CUSTOMER]));

/**
 * @swagger
 * /pix/keys:
 *   post:
 *     tags: [PIX Keys]
 *     summary: Register a new PIX key
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/PixKeyRequest'
 *     responses:
 *       201:
 *         description: PIX key created
 *       409:
 *         description: PIX key already exists
 */
router.post('/', pixKeyValidation, pixKeyController.create);

/**
 * @swagger
 * /pix/keys:
 *   get:
 *     tags: [PIX Keys]
 *     summary: List PIX keys
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of PIX keys
 */
router.get('/', pixKeyController.list);

/**
 * @swagger
 * /pix/keys/{id}:
 *   delete:
 *     tags: [PIX Keys]
 *     summary: Remove a PIX key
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
 *         description: Key removed
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 */
router.delete('/:id', pixKeyController.remove);

module.exports = router;
