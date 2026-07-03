const express = require('express');
const qaController = require('../controllers/qa.controller');
const { authenticate } = require('../middlewares/auth.middleware');
const { qaModeOnly } = require('../middlewares/qa.middleware');

const router = express.Router();

router.use(qaModeOnly);

/**
 * @swagger
 * /qa/force-insufficient-balance:
 *   post:
 *     tags: [QA Mode]
 *     summary: Force account balance to zero
 *     description: Only available when QA_MODE=true
 *     security:
 *       - bearerAuth: []
 */
router.post('/force-insufficient-balance', authenticate, qaController.forceInsufficientBalance);

/**
 * @swagger
 * /qa/force-timeout:
 *   get:
 *     tags: [QA Mode]
 *     summary: Simulate 5 second timeout
 */
router.get('/force-timeout', qaController.forceTimeout);

/**
 * @swagger
 * /qa/force-error:
 *   get:
 *     tags: [QA Mode]
 *     summary: Simulate internal server error
 */
router.get('/force-error', qaController.forceInternalError);

/**
 * @swagger
 * /qa/expire-token:
 *   post:
 *     tags: [QA Mode]
 *     summary: Revoke all refresh tokens
 *     security:
 *       - bearerAuth: []
 */
router.post('/expire-token', authenticate, qaController.expireToken);

/**
 * @swagger
 * /qa/expire-session:
 *   post:
 *     tags: [QA Mode]
 *     summary: Expire user session
 *     security:
 *       - bearerAuth: []
 */
router.post('/expire-session', authenticate, qaController.expireSession);

/**
 * @swagger
 * /qa/create-test-user:
 *   post:
 *     tags: [QA Mode]
 *     summary: Create a test user
 */
router.post('/create-test-user', qaController.createTestUser);

/**
 * @swagger
 * /qa/generate-duplicate-transaction:
 *   post:
 *     tags: [QA Mode]
 *     summary: Create transaction for idempotency testing
 *     security:
 *       - bearerAuth: []
 */
router.post('/generate-duplicate-transaction', authenticate, qaController.generateDuplicateTransaction);

/**
 * @swagger
 * /qa/mfa-token:
 *   get:
 *     tags: [QA Mode]
 *     summary: Get a valid MFA token for testing
 *     security:
 *       - bearerAuth: []
 */
router.get('/mfa-token', authenticate, qaController.getMfaToken);

module.exports = router;
