const crypto = require('crypto');
const mongoose = require('mongoose');
const { today } = require('../utils');

// Leaves out characters that are easily confused, such as 0 and O
const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const newInviteCode = () => Array.from({ length: 10 }, () => LETTERS[crypto.randomInt(LETTERS.length)]).join('');

const contractSchema = new mongoose.Schema({
  title: { type: String, required: true },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  renter: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
  // The tenant signs up with this code, which then stops working
  inviteCode: {
    type: String,
    unique: true,
    sparse: true,
    default() { return this.renter ? undefined : newInviteCode(); },
  },
  price: { type: Number, required: true },
  // Calendar dates (YYYY-MM-DD), so they never shift between time zones
  startDate: { type: String, required: true },
  endDate: { type: String, required: true },
  status: { type: String, enum: ['active', 'terminated'], default: 'active' },
});

contractSchema.methods.currentStatus = function currentStatus() {
  if (this.status === 'terminated') return 'terminated';
  if (this.endDate < today()) return 'expired';
  return this.startDate > today() ? 'upcoming' : 'active';
};

/** Contracts the user is part of, as landlord or tenant. */
contractSchema.statics.forUser = function forUser(userId) {
  return this.find({ $or: [{ owner: userId }, { renter: userId }] });
};

module.exports = mongoose.model('Contract', contractSchema);
