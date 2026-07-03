const ERROR_CODES = {
  INSUFFICIENT_FUNDS: { status: 400, error: 'Business Rule', message: 'Insufficient balance.' },
  ACCOUNT_BLOCKED: { status: 403, error: 'Business Rule', message: 'Account is blocked.' },
  TOKEN_EXPIRED: { status: 401, error: 'Authentication', message: 'Token has expired.' },
  INVALID_TOKEN: { status: 401, error: 'Authentication', message: 'Invalid or missing token.' },
  INVALID_PIX_KEY: { status: 400, error: 'Business Rule', message: 'PIX key not found or invalid.' },
  LIMIT_EXCEEDED: {
    status: 400,
    error: 'Business Rule',
    message: 'Daily transfer limit exceeded.',
  },
  DUPLICATE_TRANSACTION: {
    status: 409,
    error: 'Business Rule',
    message: 'Duplicate transaction detected.',
  },
  UNAUTHORIZED_DEVICE: {
    status: 403,
    error: 'Security',
    message: 'Device not authorized for this operation.',
  },
  INVALID_ACCOUNT: { status: 404, error: 'Not Found', message: 'Account not found.' },
  ACCOUNT_NOT_FOUND: { status: 404, error: 'Not Found', message: 'Account not found.' },
  USER_NOT_FOUND: { status: 404, error: 'Not Found', message: 'User not found.' },
  ACCESS_DENIED: {
    status: 403,
    error: 'Forbidden',
    message: 'You are not allowed to access this resource.',
  },
  INSUFFICIENT_ROLE: {
    status: 403,
    error: 'Forbidden',
    message: 'Your role does not have permission to perform this action.',
  },
  PIX_KEY_ALREADY_EXISTS: {
    status: 409,
    error: 'Business Rule',
    message: 'PIX key already registered.',
  },
  PIX_KEY_NOT_FOUND: { status: 404, error: 'Not Found', message: 'PIX key not found.' },
  VALIDATION_ERROR: { status: 400, error: 'Validation', message: 'Request validation failed.' },
  UNAUTHORIZED: { status: 401, error: 'Authentication', message: 'Unauthorized access.' },
  FORBIDDEN: { status: 403, error: 'Forbidden', message: 'Access forbidden.' },
  NOT_FOUND: { status: 404, error: 'Not Found', message: 'Resource not found.' },
  INTERNAL_ERROR: {
    status: 500,
    error: 'Internal Server Error',
    message: 'An unexpected error occurred.',
  },
  INVALID_AMOUNT: { status: 400, error: 'Business Rule', message: 'Invalid transfer amount.' },
  CARD_BLOCKED: { status: 403, error: 'Business Rule', message: 'Card is blocked.' },
  INVALID_CREDENTIALS: {
    status: 401,
    error: 'Authentication',
    message: 'Invalid email or password.',
  },
  USER_EXISTS: { status: 409, error: 'Conflict', message: 'User already exists.' },
  TRANSFER_NOT_FOUND: { status: 404, error: 'Not Found', message: 'PIX transfer not found.' },
  TRANSFER_ALREADY_CONFIRMED: {
    status: 400,
    error: 'Business Rule',
    message: 'Transfer already confirmed.',
  },
  MFA_REQUIRED: { status: 403, error: 'Security', message: 'MFA token required.' },
  MFA_INVALID: { status: 401, error: 'Security', message: 'Invalid or expired MFA token.' },
  ADMIN_UNAUTHORIZED: { status: 403, error: 'Authorization', message: 'Invalid admin credentials.' },
};

class AppError extends Error {
  constructor(code, message, details = null) {
    const errorDef = ERROR_CODES[code] || ERROR_CODES.INTERNAL_ERROR;
    super(message || errorDef.message);
    this.code = code;
    this.status = errorDef.status;
    this.error = errorDef.error;
    this.details = details;
  }
}

module.exports = { AppError, ERROR_CODES };
