const { body } = require('express-validator');
const { validateRequest } = require('../utils/validators');

const registerValidation = [
  body('email').isEmail().withMessage('Valid email is required'),
  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters')
    .matches(/[A-Z]/)
    .withMessage('Password must contain uppercase letter')
    .matches(/[0-9]/)
    .withMessage('Password must contain a number'),
  body('fullName').notEmpty().withMessage('Full name is required'),
  body('cpf')
    .isLength({ min: 11, max: 11 })
    .withMessage('CPF must have 11 digits')
    .isNumeric()
    .withMessage('CPF must be numeric'),
  body('phone').optional().isMobilePhone('pt-BR').withMessage('Invalid phone number'),
  validateRequest,
];

const loginValidation = [
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required'),
  validateRequest,
];

const refreshValidation = [
  body('refreshToken').notEmpty().withMessage('Refresh token is required'),
  validateRequest,
];

const pixTransferValidation = [
  body('pixKey').notEmpty().withMessage('PIX key is required'),
  body('amount').isFloat({ gt: 0 }).withMessage('Amount must be greater than zero'),
  body('mfaToken').notEmpty().withMessage('MFA token is required'),
  body('description').optional().isString(),
  validateRequest,
];

const pixConfirmValidation = [
  body('transactionId').notEmpty().withMessage('Transaction ID is required'),
  body('mfaToken').notEmpty().withMessage('MFA token is required'),
  validateRequest,
];

const pixKeyValidation = [
  body('keyType')
    .isIn(['CPF', 'EMAIL', 'PHONE', 'RANDOM'])
    .withMessage('Invalid key type'),
  body('keyValue').notEmpty().withMessage('Key value is required'),
  validateRequest,
];

const updateLimitsValidation = [
  body('dailyLimit').isFloat({ min: 100, max: 50000 }).withMessage('Invalid daily limit'),
  validateRequest,
];

const cardActionValidation = [
  body('cardId').notEmpty().withMessage('Card ID is required'),
  validateRequest,
];

module.exports = {
  registerValidation,
  loginValidation,
  refreshValidation,
  pixTransferValidation,
  pixConfirmValidation,
  pixKeyValidation,
  updateLimitsValidation,
  cardActionValidation,
};
