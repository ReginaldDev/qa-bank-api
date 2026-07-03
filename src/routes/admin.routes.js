const express = require('express');
const adminController = require('../controllers/admin.controller');
const { authenticate } = require('../middlewares/auth.middleware');
const { authorize } = require('../middlewares/authorize.middleware');
const { ROLES } = require('../config/roles');

const router = express.Router();

router.use(authenticate);

/**
 * @swagger
 * /admin/accounts:
 *   get:
 *     tags: [Admin]
 *     summary: Returns all accounts
 *     description: Requires ADMIN, ANALYST or SUPERVISOR role. Supports pagination, sorting and filters. Third-party PII is masked.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: pageSize
 *         schema:
 *           type: integer
 *           default: 20
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [ACTIVE, BLOCKED]
 *       - in: query
 *         name: holder
 *         schema:
 *           type: string
 *         description: Filter by holder name (partial match)
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [createdAt, balance, accountNumber, status]
 *       - in: query
 *         name: sortOrder
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *     responses:
 *       200:
 *         description: Paginated list of all accounts
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 */
router.get(
  '/accounts',
  authorize([ROLES.ADMIN, ROLES.ANALYST, ROLES.SUPERVISOR]),
  adminController.listAccounts,
);

/**
 * @swagger
 * /admin/reset-database:
 *   post:
 *     tags: [Admin]
 *     summary: Reset entire database
 *     description: ADMIN role only. Use with caution.
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Database reset
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 */
router.post('/reset-database', authorize([ROLES.ADMIN]), adminController.resetDatabase);

/**
 * @swagger
 * /admin/create-demo-data:
 *   post:
 *     tags: [Admin]
 *     summary: Create demo users and seed data
 *     description: ADMIN role only.
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Demo data created
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 */
router.post('/create-demo-data', authorize([ROLES.ADMIN]), adminController.createDemoData);

module.exports = router;
