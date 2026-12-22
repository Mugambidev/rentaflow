const express = require('express');
const Contract = require('../models/Contract');
const Payment = require('../models/Payment');
const { auth, onlyRole, findContract } = require('../middleware/auth');
const { HttpError, route, text, amount, isDate } = require('../utils');

const router = express.Router();
router.use(auth);

router.get('/', route(async (req, res) => {
  const contracts = await Contract.forUser(req.user._id).distinct('_id');
  const payments = await Payment.find({ contract: { $in: contracts } })
    .populate('contract', 'title').populate('user', 'name').sort('-createdAt');
  res.json(payments.map((payment) => ({
    id: payment._id,
    contract: payment.contract.title,
    tenant: payment.user.name,
    amount: payment.amount,
    month: payment.month,
    method: payment.method,
    reference: payment.reference,
    status: payment.status,
    createdAt: payment.createdAt,
  })));
}));

router.post('/', onlyRole('renter', 'Only tenants can report payments'), route(async (req, res) => {
  const contract = await findContract(req, req.body.contract);
  const month = text(req.body.month, 'Month');
  if (!isDate(`${month}-01`)) throw new HttpError(400, 'Month must look like 2026-01');
  const method = text(req.body.method, 'Payment method');
  if (!Payment.schema.path('method').enumValues.includes(method)) throw new HttpError(400, 'Choose a payment method');
  const reference = text(req.body.reference, 'Reference', { max: 60, required: method !== 'cash' });
  const payment = await Payment.create({
    contract: contract._id, user: req.user._id, amount: amount(req.body.amount, 'Amount'), month, method, reference,
  });
  res.status(201).json({ id: payment._id, status: payment.status });
}));

// Only the landlord can say whether the money arrived, and only once
router.post('/:id/:decision(confirm|reject)', onlyRole('owner', 'Only landlords can confirm payments'),
  route(async (req, res) => {
    const contracts = await Contract.find({ owner: req.user._id }).distinct('_id');
    const status = req.params.decision === 'confirm' ? 'confirmed' : 'rejected';
    const payment = await Payment.findOneAndUpdate(
      { _id: req.params.id, contract: { $in: contracts }, status: 'pending' }, { status }, { returnDocument: 'after' },
    );
    if (!payment) throw new HttpError(404, 'No payment is waiting for a decision');
    res.json({ id: payment._id, status: payment.status });
  }));

module.exports = router;
