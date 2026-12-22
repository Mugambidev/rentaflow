const jwt = require('jsonwebtoken');
const config = require('../config');
const User = require('../models/User');
const Contract = require('../models/Contract');
const { HttpError, route, text } = require('../utils');

/** Sets req.user from the token. Routes must never take the user from the request body. */
const auth = (req, res, next) =>
  route(async () => {
    const token = req.header('Authorization')?.replace(/^Bearer /, '');
    let id;
    try {
      ({ id } = jwt.verify(token || '', config.jwtSecret, { algorithms: ['HS256'] }));
    } catch {
      throw new HttpError(401, 'Please log in again');
    }
    req.user = await User.findById(id).select('-password');
    if (!req.user) throw new HttpError(401, 'Please log in again');
    next();
  })(req, res, next);

const onlyRole = (role, message) => (req, res, next) =>
  next(req.user.role === role ? undefined : new HttpError(403, message));

/** Finds a contract the user is part of. Others get "not found", so ids reveal nothing. */
async function findContract(req, id) {
  const contract = await Contract.forUser(req.user._id).findOne({ _id: text(id, 'Contract') });
  if (!contract) throw new HttpError(404, 'Contract not found');
  return contract;
}

module.exports = { auth, onlyRole, findContract };
