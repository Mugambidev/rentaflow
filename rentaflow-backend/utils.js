const config = require('./config');

/** An error whose message is safe to show to the user. */
class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

/** Passes errors from async route handlers to the error handler. */
const route = (handler) => (req, res, next) => Promise.resolve(handler(req, res)).catch(next);

/** Only accepts strings, so query objects such as {"$gt": ""} never reach the database. */
function text(value, label, { max = 200, required = true } = {}) {
  const result = typeof value === 'string' ? value.trim() : '';
  if (required && !result) throw new HttpError(400, `${label} is required`);
  if (result.length > max) throw new HttpError(400, `${label} is too long`);
  return result;
}

function amount(value, label) {
  const result = Number(value);
  if (!Number.isFinite(result) || result <= 0 || result > 1e9) throw new HttpError(400, `${label} must be more than 0`);
  return Math.round(result * 100) / 100;
}

/** Today as YYYY-MM-DD in the configured time zone. */
const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: config.timeZone }).format(new Date());

const isDate = (value) =>
  typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  !Number.isNaN(Date.parse(value)) && new Date(value).toISOString().startsWith(value);

function date(value, label) {
  if (!isDate(value)) throw new HttpError(400, `${label} must be a valid date`);
  return value;
}

module.exports = { HttpError, route, text, amount, today, isDate, date };
