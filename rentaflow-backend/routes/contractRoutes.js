const express = require('express');
const Contract = require('../models/Contract');
const { auth, onlyRole, findContract } = require('../middleware/auth');
const { HttpError, route, text, amount, date } = require('../utils');

const router = express.Router();
const ownerOnly = onlyRole('owner', 'Only landlords can manage contracts');
router.use(auth);

function view(contract, user) {
  const isOwner = contract.owner._id.equals(user._id);
  return {
    id: contract._id,
    title: contract.title,
    price: contract.price,
    startDate: contract.startDate,
    endDate: contract.endDate,
    status: contract.currentStatus(),
    landlord: contract.owner.name,
    tenant: contract.renter?.name || null,
    ...(isOwner && contract.inviteCode && { inviteCode: contract.inviteCode }),
  };
}

const withPeople = (query) => query.populate('owner renter', 'name');

function readContract(body) {
  const fields = {
    title: text(body.title, 'Property name'),
    price: amount(body.price, 'Monthly rent'),
    startDate: date(body.startDate, 'Start date'),
    endDate: date(body.endDate, 'End date'),
  };
  if (fields.endDate <= fields.startDate) throw new HttpError(400, 'End date must be after the start date');
  return fields;
}

router.get('/', route(async (req, res) => {
  const contracts = await withPeople(Contract.forUser(req.user._id)).sort('-startDate');
  res.json(contracts.map((contract) => view(contract, req.user)));
}));

router.post('/', ownerOnly, route(async (req, res) => {
  const contract = await Contract.create({ ...readContract(req.body), owner: req.user._id });
  res.status(201).json(view(await contract.populate('owner', 'name'), req.user));
}));

router.put('/:id', ownerOnly, route(async (req, res) => {
  const contract = await findContract(req, req.params.id);
  contract.set(readContract(req.body));
  await contract.save();
  res.json(view(await contract.populate('owner renter', 'name'), req.user));
}));

router.post('/:id/end', ownerOnly, route(async (req, res) => {
  const contract = await findContract(req, req.params.id);
  contract.status = 'terminated';
  contract.inviteCode = undefined;
  await contract.save();
  res.json(view(await contract.populate('owner renter', 'name'), req.user));
}));

module.exports = router;
