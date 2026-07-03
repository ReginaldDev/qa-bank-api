const express = require('express');
const statementController = require('../controllers/statement.controller');
const { authenticate } = require('../middlewares/auth.middleware');
const { authorize } = require('../middlewares/authorize.middleware');
const { ROLES } = require('../config/roles');

const router = express.Router();

router.use(authenticate, authorize([ROLES.CUSTOMER]));

/**
 * @swagger
 * /statement:
 *   get:
 *     tags: [Statement]
 *     summary: Get account statement
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date
 *     responses:
 *       200:
 *         description: Account statement
 */
router.get('/', statementController.list);

/**
 * @swagger
 * /statement/{id}:
 *   get:
 *     tags: [Statement]
 *     summary: Get statement entry by ID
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
 *         description: Statement entry
 */
router.get('/:id', statementController.getById);

module.exports = router;
