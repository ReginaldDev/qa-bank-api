const { maskCpf } = require('./idGenerator');

function maskEmail(email) {
  if (!email || !email.includes('@')) return email;
  const [local, domain] = email.split('@');
  const maskedLocal = local.length <= 2 ? '***' : `${local[0]}***${local.slice(-1)}`;
  return `${maskedLocal}@${domain}`;
}

function maskPhone(phone) {
  if (!phone || phone.length < 4) return phone;
  return `*****${phone.slice(-4)}`;
}

function maskHolder(user, { isOwner = false } = {}) {
  if (!user) return undefined;

  if (isOwner) {
    return {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      cpf: maskCpf(user.cpf),
      phone: user.phone ? maskPhone(user.phone) : undefined,
    };
  }

  return {
    id: user.id,
    fullName: user.fullName,
    email: maskEmail(user.email),
    cpf: maskCpf(user.cpf),
    phone: user.phone ? maskPhone(user.phone) : undefined,
  };
}

function stripSensitiveUserFields(user) {
  if (!user) return undefined;
  const { password, refreshTokens, mfaTokens, ...safe } = user;
  return safe;
}

module.exports = {
  maskEmail,
  maskPhone,
  maskCpf,
  maskHolder,
  stripSensitiveUserFields,
};
