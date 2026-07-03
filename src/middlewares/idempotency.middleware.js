const prisma = require('../database/prisma');

async function idempotencyMiddleware(req, res, next) {
  const idempotencyKey = req.headers['idempotency-key'];
  if (!idempotencyKey) {
    return next();
  }

  req.idempotencyKey = idempotencyKey;

  const existing = await prisma.idempotencyRecord.findUnique({
    where: { idempotencyKey },
  });

  if (existing) {
    res.setHeader('Idempotency-Key', idempotencyKey);
    res.setHeader('X-Idempotent-Replayed', 'true');
    return res.status(existing.statusCode).json(JSON.parse(existing.response));
  }

  const originalJson = res.json.bind(res);
  res.json = async (body) => {
    if (res.statusCode >= 200 && res.statusCode < 300) {
      try {
        await prisma.idempotencyRecord.create({
          data: {
            idempotencyKey,
            endpoint: req.originalUrl,
            response: JSON.stringify(body),
            statusCode: res.statusCode,
          },
        });
      } catch (err) {
        console.error('Failed to save idempotency record:', err.message);
      }
    }
    res.setHeader('Idempotency-Key', idempotencyKey);
    return originalJson(body);
  };

  next();
}

module.exports = { idempotencyMiddleware };
