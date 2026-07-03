const { AppError } = require('../utils/errors');
const { generateTraceId } = require('../utils/idGenerator');

function errorHandler(err, req, res, _next) {
  const traceId = req.correlationId || generateTraceId();

  if (err instanceof AppError) {
    return res.status(err.status).json({
      timestamp: new Date().toISOString(),
      path: req.originalUrl,
      status: err.status,
      error: err.error,
      code: err.code,
      message: err.message,
      details: err.details || undefined,
      traceId,
    });
  }

  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      timestamp: new Date().toISOString(),
      path: req.originalUrl,
      status: 401,
      error: 'Authentication',
      code: 'INVALID_TOKEN',
      message: 'Invalid or missing token.',
      traceId,
    });
  }

  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({
      timestamp: new Date().toISOString(),
      path: req.originalUrl,
      status: 401,
      error: 'Authentication',
      code: 'TOKEN_EXPIRED',
      message: 'Token has expired.',
      traceId,
    });
  }

  console.error(`[${traceId}] Unhandled error:`, err);

  return res.status(500).json({
    timestamp: new Date().toISOString(),
    path: req.originalUrl,
    status: 500,
    error: 'Internal Server Error',
    code: 'INTERNAL_ERROR',
    message: 'An unexpected error occurred.',
    traceId,
  });
}

function notFoundHandler(req, res) {
  const traceId = req.correlationId || generateTraceId();
  res.status(404).json({
    timestamp: new Date().toISOString(),
    path: req.originalUrl,
    status: 404,
    error: 'Not Found',
    code: 'NOT_FOUND',
    message: `Route ${req.method} ${req.originalUrl} not found.`,
    traceId,
  });
}

module.exports = { errorHandler, notFoundHandler };
