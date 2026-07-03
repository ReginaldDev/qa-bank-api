const prisma = require('../database/prisma');

const tokenRepository = {
  createRefreshToken(data) {
    return prisma.refreshToken.create({ data });
  },

  findRefreshToken(token) {
    return prisma.refreshToken.findUnique({
      where: { token },
      include: { user: true },
    });
  },

  revokeRefreshToken(token) {
    return prisma.refreshToken.update({
      where: { token },
      data: { revoked: true },
    });
  },

  revokeAllUserTokens(userId) {
    return prisma.refreshToken.updateMany({
      where: { userId, revoked: false },
      data: { revoked: true },
    });
  },

  createMfaToken(data) {
    return prisma.mfaToken.create({ data });
  },

  findValidMfaToken(userId, token) {
    return prisma.mfaToken.findFirst({
      where: { userId, token, used: false },
      orderBy: { createdAt: 'desc' },
    });
  },

  markMfaTokenUsed(id) {
    return prisma.mfaToken.update({
      where: { id },
      data: { used: true },
    });
  },
};

module.exports = tokenRepository;
