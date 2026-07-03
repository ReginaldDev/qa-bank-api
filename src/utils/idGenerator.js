const { v4: uuidv4 } = require('uuid');

let transactionCounter = 0;

function resetTransactionCounter() {
  transactionCounter = 0;
}

function generateTransactionId() {
  transactionCounter += 1;
  const date = new Date();
  const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
  const seq = String(transactionCounter).padStart(6, '0');
  return `TXN-${dateStr}-${seq}`;
}

function generateEndToEndId() {
  const date = new Date();
  const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
  const timeStr = date.toTimeString().slice(0, 8).replace(/:/g, '');
  const random = String(Math.floor(Math.random() * 1e14)).padStart(14, '0');
  return `E18236123${dateStr}${timeStr}${random}`.slice(0, 32);
}

function generateAuthorizationCode() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

function generateTraceId() {
  return uuidv4();
}

function generateAccountNumber() {
  const part1 = String(Math.floor(10000 + Math.random() * 90000));
  const part2 = String(Math.floor(100000 + Math.random() * 900000));
  return `${part1}-${part2}`;
}

function generateCardNumber() {
  const digits = [];
  for (let i = 0; i < 16; i++) {
    digits.push(Math.floor(Math.random() * 10));
  }
  return digits.join('');
}

function maskCardNumber(cardNumber) {
  return `**** **** **** ${cardNumber.slice(-4)}`;
}

function maskCpf(cpf) {
  if (!cpf || cpf.length < 11) return cpf;
  return `***.${cpf.slice(3, 6)}.${cpf.slice(6, 9)}-**`;
}

function formatCurrency(amount) {
  return parseFloat(amount.toFixed(2));
}

module.exports = {
  resetTransactionCounter,
  generateTransactionId,
  generateEndToEndId,
  generateAuthorizationCode,
  generateTraceId,
  generateAccountNumber,
  generateCardNumber,
  maskCardNumber,
  maskCpf,
  formatCurrency,
};
