const { generateTraceId } = require('../utils/idGenerator');

function correlationMiddleware(req, res, next) {
  const correlationId = req.headers['x-correlation-id'] || generateTraceId();
  req.correlationId = correlationId;
  res.setHeader('X-Correlation-ID', correlationId);
  next();
}

module.exports = { correlationMiddleware };
