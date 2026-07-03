function parseDuration(duration) {
  const match = duration.match(/^(\d+)([smhd])$/);
  if (!match) return 3600000;
  const value = parseInt(match[1], 10);
  const unit = match[2];
  const multipliers = { s: 1000, m: 60000, h: 3600000, d: 86400000 };
  return value * multipliers[unit];
}

function addDuration(date, duration) {
  return new Date(date.getTime() + parseDuration(duration));
}

function isExpired(date) {
  return new Date() > new Date(date);
}

function startOfDay(date = new Date()) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

function shouldResetDailyLimit(dailyResetAt) {
  const resetDate = startOfDay(new Date(dailyResetAt));
  const today = startOfDay();
  return today > resetDate;
}

module.exports = {
  parseDuration,
  addDuration,
  isExpired,
  startOfDay,
  shouldResetDailyLimit,
};
