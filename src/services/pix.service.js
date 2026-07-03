const prisma = require('../database/prisma');
const pixRepository = require('../repositories/pix.repository');
const pixKeyRepository = require('../repositories/pixKey.repository');
const accountRepository = require('../repositories/account.repository');
const statementRepository = require('../repositories/statement.repository');
const notificationRepository = require('../repositories/notification.repository');
const accountService = require('./account.service');
const authService = require('./auth.service');
const { AppError } = require('../utils/errors');
const {
  generateTransactionId,
  generateEndToEndId,
  generateAuthorizationCode,
  formatCurrency,
} = require('../utils/idGenerator');
const config = require('../config');

const pixService = {
  async initiateTransfer(userId, { pixKey, amount, description, mfaToken }, idempotencyKey) {
    if (idempotencyKey) {
      const existing = await pixRepository.findByIdempotencyKey(idempotencyKey);
      if (existing) {
        return this._formatTransferResponse(existing);
      }
    }

    if (amount <= 0) throw new AppError('INVALID_AMOUNT', 'Transfer amount must be greater than zero.');
    if (amount < 0) throw new AppError('INVALID_AMOUNT');

    await authService.validateMfa(userId, mfaToken);

    const senderAccount = await accountService.getAccountForTransfer(userId);
    const formattedAmount = formatCurrency(amount);

    if (senderAccount.balance < formattedAmount) {
      throw new AppError('INSUFFICIENT_FUNDS');
    }

    if (senderAccount.dailyUsed + formattedAmount > senderAccount.dailyLimit) {
      throw new AppError('LIMIT_EXCEEDED');
    }

    const receiverPixKey = await pixKeyRepository.findByKeyValue(pixKey);
    if (!receiverPixKey || receiverPixKey.status !== 'ACTIVE') {
      throw new AppError('INVALID_PIX_KEY');
    }

    if (receiverPixKey.accountId === senderAccount.id) {
      throw new AppError('VALIDATION_ERROR', 'Cannot transfer to your own PIX key.');
    }

    const transactionId = generateTransactionId();
    const endToEndId = generateEndToEndId();
    const authorizationCode = generateAuthorizationCode();

    const transfer = await pixRepository.create({
      transactionId,
      endToEndId,
      authorizationCode,
      senderAccountId: senderAccount.id,
      receiverAccountId: receiverPixKey.accountId,
      receiverPixKey: pixKey,
      receiverName: receiverPixKey.account?.user?.fullName,
      amount: formattedAmount,
      currency: config.bank.currency,
      description: description || 'PIX Transfer',
      status: 'PENDING',
      idempotencyKey: idempotencyKey || null,
      receiptAvailable: false,
    });

    return this._formatTransferResponse(transfer);
  },

  async confirmTransfer(userId, { transactionId, mfaToken }) {
    await authService.validateMfa(userId, mfaToken);

    const transfer = await pixRepository.findByTransactionId(transactionId);
    if (!transfer) throw new AppError('TRANSFER_NOT_FOUND');

    const senderAccount = await accountRepository.findByUserId(userId);
    if (!senderAccount || transfer.senderAccountId !== senderAccount.id) {
      throw new AppError('FORBIDDEN');
    }

    if (transfer.status === 'SUCCESS') {
      throw new AppError('TRANSFER_ALREADY_CONFIRMED');
    }

    if (transfer.status !== 'PENDING') {
      throw new AppError('VALIDATION_ERROR', `Transfer status is ${transfer.status}.`);
    }

    const amount = transfer.amount;
    const refreshedSender = await accountRepository.findById(transfer.senderAccountId);

    if (refreshedSender.balance < amount) {
      await pixRepository.update(transfer.id, { status: 'FAILED' });
      throw new AppError('INSUFFICIENT_FUNDS');
    }

    const receiverAccount = await accountRepository.findById(transfer.receiverAccountId);
    if (!receiverAccount) throw new AppError('INVALID_ACCOUNT');

    const result = await prisma.$transaction(async (tx) => {
      const newSenderBalance = formatCurrency(refreshedSender.balance - amount);
      const newReceiverBalance = formatCurrency(receiverAccount.balance + amount);
      const newDailyUsed = formatCurrency(refreshedSender.dailyUsed + amount);

      await tx.account.update({
        where: { id: refreshedSender.id },
        data: { balance: newSenderBalance, dailyUsed: newDailyUsed },
      });

      await tx.account.update({
        where: { id: receiverAccount.id },
        data: { balance: newReceiverBalance },
      });

      const senderTxnId = generateTransactionId();
      const receiverTxnId = generateTransactionId();

      await tx.statement.create({
        data: {
          accountId: refreshedSender.id,
          transactionId: senderTxnId,
          type: 'PIX_OUT',
          amount: -amount,
          balanceAfter: newSenderBalance,
          description: `PIX enviado para ${transfer.receiverName || transfer.receiverPixKey}`,
        },
      });

      await tx.statement.create({
        data: {
          accountId: receiverAccount.id,
          transactionId: receiverTxnId,
          type: 'PIX_IN',
          amount: amount,
          balanceAfter: newReceiverBalance,
          description: `PIX recebido de ${transfer.senderAccount?.user?.fullName || 'Remetente'}`,
        },
      });

      await tx.transaction.create({
        data: {
          accountId: refreshedSender.id,
          transactionId: senderTxnId,
          type: 'PIX_OUT',
          amount: -amount,
          balanceAfter: newSenderBalance,
          description: `PIX para ${transfer.receiverPixKey}`,
          counterpartyName: transfer.receiverName,
          status: 'COMPLETED',
        },
      });

      await tx.transaction.create({
        data: {
          accountId: receiverAccount.id,
          transactionId: receiverTxnId,
          type: 'PIX_IN',
          amount: amount,
          balanceAfter: newReceiverBalance,
          description: `PIX de ${transfer.senderAccount?.user?.fullName}`,
          counterpartyName: transfer.senderAccount?.user?.fullName,
          status: 'COMPLETED',
        },
      });

      const confirmed = await tx.pixTransfer.update({
        where: { id: transfer.id },
        data: {
          status: 'SUCCESS',
          confirmedAt: new Date(),
          receiptAvailable: true,
        },
        include: {
          senderAccount: { include: { user: true } },
          receiverAccount: { include: { user: true } },
        },
      });

      return confirmed;
    });

    await notificationRepository.create({
      userId: refreshedSender.userId,
      title: 'PIX Enviado',
      message: `Transferência de R$ ${amount.toFixed(2)} realizada com sucesso.`,
      type: 'PIX',
    });

    await notificationRepository.create({
      userId: receiverAccount.userId,
      title: 'PIX Recebido',
      message: `Você recebeu R$ ${amount.toFixed(2)} via PIX.`,
      type: 'PIX',
    });

    return this._formatTransferResponse(result);
  },

  async getTransfer(userId, id) {
    const transfer = await pixRepository.findById(id);
    if (!transfer) {
      const byTxn = await pixRepository.findByTransactionId(id);
      if (!byTxn) throw new AppError('TRANSFER_NOT_FOUND');
      return this._validateAndFormat(userId, byTxn);
    }
    return this._validateAndFormat(userId, transfer);
  },

  async getHistory(userId, { page, limit }) {
    const account = await accountRepository.findByUserId(userId);
    if (!account) throw new AppError('INVALID_ACCOUNT');

    const transfers = await pixRepository.findByAccountId(account.id, { page, limit });
    const total = await pixRepository.countByAccountId(account.id);

    return {
      data: transfers.map((t) => this._formatTransferResponse(t)),
      pagination: {
        page: parseInt(page, 10) || 1,
        limit: parseInt(limit, 10) || 20,
        total,
        totalPages: Math.ceil(total / (parseInt(limit, 10) || 20)),
      },
    };
  },

  _validateAndFormat(userId, transfer) {
    const account = transfer.senderAccount?.userId === userId ||
      transfer.receiverAccount?.userId === userId;
    if (!account) throw new AppError('FORBIDDEN');
    return this._formatTransferResponse(transfer);
  },

  _formatTransferResponse(transfer) {
    return {
      id: transfer.id,
      transactionId: transfer.transactionId,
      endToEndId: transfer.endToEndId,
      status: transfer.status,
      amount: transfer.amount,
      currency: transfer.currency,
      description: transfer.description,
      sender: transfer.senderAccount
        ? {
            accountId: transfer.senderAccount.id,
            accountNumber: transfer.senderAccount.accountNumber,
            branch: transfer.senderAccount.branch,
            name: transfer.senderAccount.user?.fullName,
          }
        : null,
      receiver: {
        pixKey: transfer.receiverPixKey,
        name: transfer.receiverName || transfer.receiverAccount?.user?.fullName,
        accountNumber: transfer.receiverAccount?.accountNumber,
      },
      authorizationCode: transfer.authorizationCode,
      receiptAvailable: transfer.receiptAvailable,
      createdAt: transfer.createdAt,
      confirmedAt: transfer.confirmedAt,
    };
  },
};

module.exports = pixService;
