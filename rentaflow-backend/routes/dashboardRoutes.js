const express = require('express');
const Contract = require('../models/Contract');
const Message = require('../models/Message');
const Payment = require('../models/Payment');
const Visitor = require('../models/Visitor');
const { auth } = require('../middleware/auth');
const { route, today } = require('../utils');

const router = express.Router();

router.get('/', auth, route(async (req, res) => {
  const all = await Contract.forUser(req.user._id);
  const ids = all.map((contract) => contract._id);
  // Rent is only due once a tenant has moved in
  const current = all.filter((contract) => contract.renter && contract.currentStatus() === 'active');
  const month = today().slice(0, 7);

  const [confirmed, pendingPayments, unreadMessages, visitorsToday] = await Promise.all([
    Payment.find({ contract: { $in: current.map((contract) => contract._id) }, month, status: 'confirmed' }),
    Payment.countDocuments({ contract: { $in: ids }, status: 'pending' }),
    Message.countDocuments({ receiver: req.user._id, read: false }),
    Visitor.countDocuments({ contract: { $in: ids }, visitDate: today() }),
  ]);

  // Worked out per contract, so paying extra on one doesn't hide rent owed on another
  const rentOutstanding = current.reduce((total, contract) => {
    const paid = confirmed.filter((p) => p.contract.equals(contract._id)).reduce((sum, p) => sum + p.amount, 0);
    return total + Math.max(0, contract.price - paid);
  }, 0);

  res.json({ month, rentOutstanding, pendingPayments, unreadMessages, visitorsToday });
}));

module.exports = router;
