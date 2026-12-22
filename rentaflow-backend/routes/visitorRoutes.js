const express = require('express');
const Contract = require('../models/Contract');
const Visitor = require('../models/Visitor');
const { auth, findContract } = require('../middleware/auth');
const { HttpError, route, text, date } = require('../utils');

const router = express.Router();
router.use(auth);

router.get('/', route(async (req, res) => {
  const contracts = await Contract.forUser(req.user._id).distinct('_id');
  const visitors = await Visitor.find({ contract: { $in: contracts } })
    .populate('contract', 'title').sort('-visitDate -visitTime');
  res.json(visitors.map((visitor) => ({
    id: visitor._id,
    contract: visitor.contract.title,
    name: visitor.visitorName,
    date: visitor.visitDate,
    time: visitor.visitTime,
    notes: visitor.notes,
  })));
}));

router.post('/', route(async (req, res) => {
  const contract = await findContract(req, req.body.contract);
  const visitTime = text(req.body.time, 'Time');
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(visitTime)) throw new HttpError(400, 'Time must look like 14:30');
  const visitor = await Visitor.create({
    contract: contract._id,
    visitorName: text(req.body.name, 'Visitor name', { max: 100 }),
    visitDate: date(req.body.date, 'Date'),
    visitTime,
    notes: text(req.body.notes, 'Notes', { max: 500, required: false }),
  });
  res.status(201).json({ id: visitor._id });
}));

router.delete('/:id', route(async (req, res) => {
  const contracts = await Contract.forUser(req.user._id).distinct('_id');
  const visitor = await Visitor.findOneAndDelete({ _id: req.params.id, contract: { $in: contracts } });
  if (!visitor) throw new HttpError(404, 'Visitor not found');
  res.status(204).end();
}));

module.exports = router;
