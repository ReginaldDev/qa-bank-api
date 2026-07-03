const express = require('express');
const authRoutes = require('./auth.routes');
const accountRoutes = require('./account.routes');
const pixRoutes = require('./pix.routes');
const pixKeyRoutes = require('./pixKey.routes');
const statementRoutes = require('./statement.routes');
const cardRoutes = require('./card.routes');
const notificationRoutes = require('./notification.routes');
const adminRoutes = require('./admin.routes');
const qaRoutes = require('./qa.routes');

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/accounts', accountRoutes);
router.use('/pix', pixRoutes);
router.use('/pix/keys', pixKeyRoutes);
router.use('/statement', statementRoutes);
router.use('/cards', cardRoutes);
router.use('/notifications', notificationRoutes);
router.use('/admin', adminRoutes);
router.use('/qa', qaRoutes);

module.exports = router;
