const jwt = require('jsonwebtoken');
const config = require('../config');
const { AppError } = require('../utils/errors');
const userRepository = require('../repositories/user.repository');

async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError('INVALID_TOKEN');
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, config.jwt.secret);

    const user = await userRepository.findById(decoded.userId);
    if (!user || !user.isActive) {
      throw new AppError('UNAUTHORIZED');
    }

    req.user = user;
    req.userId = user.id;
    next();
  } catch (error) {
    if (error instanceof AppError) return next(error);
    if (error.name === 'TokenExpiredError') return next(new AppError('TOKEN_EXPIRED'));
    if (error.name === 'JsonWebTokenError') return next(new AppError('INVALID_TOKEN'));
    next(error);
  }
}

function optionalAuth(req, _res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next();
  }
  return authenticate(req, _res, next);
}

module.exports = { authenticate, optionalAuth };
