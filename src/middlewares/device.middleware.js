const prisma = require('../database/prisma');
const { AppError } = require('../utils/errors');

async function deviceCheck(req, res, next) {
  const deviceId = req.headers['x-device-id'];
  if (!deviceId) {
    return next();
  }

  if (!req.userId) {
    return next();
  }

  const device = await prisma.device.findUnique({
    where: {
      userId_deviceId: {
        userId: req.userId,
        deviceId,
      },
    },
  });

  if (device && !device.trusted) {
    return next(new AppError('UNAUTHORIZED_DEVICE'));
  }

  if (!device) {
    await prisma.device.create({
      data: {
        userId: req.userId,
        deviceId,
        name: req.headers['x-device-name'] || 'Unknown Device',
        trusted: true,
      },
    });
  }

  req.deviceId = deviceId;
  res.setHeader('X-Device-ID', deviceId);
  next();
}

module.exports = { deviceCheck };
