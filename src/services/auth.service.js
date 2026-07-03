const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const config = require('../config');
const userRepository = require('../repositories/user.repository');
const accountRepository = require('../repositories/account.repository');
const tokenRepository = require('../repositories/token.repository');
const notificationRepository = require('../repositories/notification.repository');
const { AppError } = require('../utils/errors');
const { addDuration, isExpired } = require('../utils/dateUtils');
const {
  generateAccountNumber,
  generateCardNumber,
  maskCpf,
} = require('../utils/idGenerator');

const authService = {
  async register({ email, password, fullName, cpf, phone }) {
    const existingEmail = await userRepository.findByEmail(email);
    if (existingEmail) throw new AppError('USER_EXISTS', 'Email already registered.');

    const existingCpf = await userRepository.findByCpf(cpf);
    if (existingCpf) throw new AppError('USER_EXISTS', 'CPF already registered.');

    const hashedPassword = await bcrypt.hash(password, 10);
    const accountNumber = generateAccountNumber();

    const user = await userRepository.create({
      email,
      password: hashedPassword,
      fullName,
      cpf,
      phone,
      account: {
        create: {
          accountNumber,
          branch: config.bank.branch,
          balance: 1000,
          dailyLimit: config.bank.defaultDailyLimit,
        },
      },
    });

    const cardNumber = generateCardNumber();
    const expirationDate = `${String(new Date().getFullYear() + 5).slice(-2)}/12`;

    await accountRepository.findByUserId(user.id).then(async (account) => {
      await require('../repositories/card.repository').create({
        accountId: account.id,
        cardNumber,
        holderName: fullName.toUpperCase(),
        expirationDate,
      });

      await require('../repositories/pixKey.repository').create({
        accountId: account.id,
        keyType: 'EMAIL',
        keyValue: email,
      });

      await require('../repositories/pixKey.repository').create({
        accountId: account.id,
        keyType: 'CPF',
        keyValue: cpf,
      });
    });

    await notificationRepository.create({
      userId: user.id,
      title: 'Bem-vindo ao QA Bank!',
      message: 'Sua conta foi criada com sucesso. Explore nossos serviços.',
      type: 'WELCOME',
    });

    const tokens = await this._generateTokens(user);
    const mfaToken = await this._generateMfaToken(user.id);

    return {
      user: this._sanitizeUser(user),
      ...tokens,
      mfaToken: mfaToken.token,
      mfaExpiresIn: config.jwt.mfaExpiresIn,
    };
  },

  async login({ email, password }) {
    const user = await userRepository.findByEmail(email);
    if (!user) throw new AppError('INVALID_CREDENTIALS');

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) throw new AppError('INVALID_CREDENTIALS');

    if (!user.isActive) throw new AppError('ACCOUNT_BLOCKED');

    const tokens = await this._generateTokens(user);
    const mfaToken = await this._generateMfaToken(user.id);

    return {
      user: this._sanitizeUser(user),
      ...tokens,
      mfaToken: mfaToken.token,
      mfaExpiresIn: config.jwt.mfaExpiresIn,
    };
  },

  async refresh(refreshToken) {
    if (!refreshToken) throw new AppError('INVALID_TOKEN');

    const stored = await tokenRepository.findRefreshToken(refreshToken);
    if (!stored || stored.revoked) throw new AppError('INVALID_TOKEN');
    if (isExpired(stored.expiresAt)) throw new AppError('TOKEN_EXPIRED');

    await tokenRepository.revokeRefreshToken(refreshToken);
    const tokens = await this._generateTokens(stored.user);

    return tokens;
  },

  async logout(refreshToken) {
    if (refreshToken) {
      await tokenRepository.revokeRefreshToken(refreshToken).catch(() => {});
    }
    return { message: 'Logged out successfully.' };
  },

  async getProfile(userId) {
    const user = await userRepository.findById(userId);
    if (!user) throw new AppError('USER_NOT_FOUND');

    return {
      ...this._sanitizeUser(user),
      account: user.account
        ? {
            id: user.account.id,
            accountNumber: user.account.accountNumber,
            branch: user.account.branch,
            balance: user.account.balance,
            status: user.account.status,
            dailyLimit: user.account.dailyLimit,
          }
        : null,
    };
  },

  async validateMfa(userId, token) {
    const mfaToken = await tokenRepository.findValidMfaToken(userId, token);
    if (!mfaToken) throw new AppError('MFA_INVALID');
    if (isExpired(mfaToken.expiresAt)) throw new AppError('MFA_INVALID');

    await tokenRepository.markMfaTokenUsed(mfaToken.id);
    return true;
  },

  async _generateTokens(user) {
    const accessToken = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      config.jwt.secret,
      { expiresIn: config.jwt.expiresIn },
    );

    const refreshToken = uuidv4();
    const expiresAt = addDuration(new Date(), config.jwt.refreshExpiresIn);

    await tokenRepository.createRefreshToken({
      userId: user.id,
      token: refreshToken,
      expiresAt,
    });

    return {
      accessToken,
      refreshToken,
      tokenType: 'Bearer',
      expiresIn: config.jwt.expiresIn,
    };
  },

  async _generateMfaToken(userId) {
    const token = String(Math.floor(100000 + Math.random() * 900000));
    const expiresAt = addDuration(new Date(), config.jwt.mfaExpiresIn);

    return tokenRepository.createMfaToken({
      userId,
      token,
      expiresAt,
    });
  },

  _sanitizeUser(user) {
    return {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      cpf: maskCpf(user.cpf),
      phone: user.phone,
      role: user.role,
      createdAt: user.createdAt,
    };
  },
};

module.exports = authService;
