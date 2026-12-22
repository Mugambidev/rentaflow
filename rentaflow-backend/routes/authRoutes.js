const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const config = require('../config');
const User = require('../models/User');
const Contract = require('../models/Contract');
const { HttpError, route, text } = require('../utils');

const router = express.Router();

const session = (user) => ({
  token: jwt.sign({ id: user._id }, config.jwtSecret, { expiresIn: '8h' }),
  user: { id: user._id, name: user.name, email: user.email, role: user.role },
});

const readEmail = (body) => text(body.email, 'Email', { max: 254 }).toLowerCase();

router.post('/register', route(async (req, res) => {
  const name = text(req.body.name, 'Name', { max: 100 });
  const email = readEmail(req.body);
  const password = typeof req.body.password === 'string' ? req.body.password : '';
  const role = text(req.body.role, 'Account type');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new HttpError(400, 'Enter a valid email address');
  if (password.length < 8) throw new HttpError(400, 'Password must have at least 8 characters');
  // bcrypt ignores everything after 72 bytes
  if (Buffer.byteLength(password) > 72) throw new HttpError(400, 'Password is too long');
  if (!['owner', 'renter'].includes(role)) throw new HttpError(400, 'Choose landlord or tenant');

  const invite = role === 'renter' && {
    inviteCode: text(req.body.inviteCode, 'Invite code').toUpperCase(), status: 'active', renter: null,
  };
  if (invite && !(await Contract.exists(invite))) throw new HttpError(400, 'That invite code is not valid');
  if (await User.exists({ email })) throw new HttpError(409, 'An account with that email already exists');

  const user = await User.create({ name, email, password: await bcrypt.hash(password, 10), role });
  if (invite) {
    // One atomic step, so two people can't claim the same contract
    const claimed = await Contract.findOneAndUpdate(invite, { $set: { renter: user._id }, $unset: { inviteCode: 1 } });
    if (!claimed) {
      await User.deleteOne({ _id: user._id });
      throw new HttpError(400, 'That invite code is not valid');
    }
  }
  res.status(201).json(session(user));
}));

router.post('/login', route(async (req, res) => {
  const user = await User.findOne({ email: readEmail(req.body) });
  const password = typeof req.body.password === 'string' ? req.body.password : '';
  if (!user || !(await bcrypt.compare(password, user.password))) throw new HttpError(401, 'Wrong email or password');
  res.json(session(user));
}));

module.exports = router;
