const express = require('express');
const Message = require('../models/Message');
const { auth, findContract } = require('../middleware/auth');
const { HttpError, route, text } = require('../utils');

const router = express.Router();
router.use(auth);

router.get('/', route(async (req, res) => {
  const messages = await Message.find({ $or: [{ sender: req.user._id }, { receiver: req.user._id }] })
    .populate('sender receiver', 'name').populate('contract', 'title').sort('-timestamp').limit(200);
  res.json(messages.map((message) => ({
    id: message._id,
    contract: { id: message.contract._id, title: message.contract.title },
    from: message.sender.name,
    to: message.receiver.name,
    sent: message.sender._id.equals(req.user._id),
    content: message.content,
    read: message.read,
    date: message.timestamp,
  })));
}));

// The receiver is always the other person on the contract, so strangers can't be messaged
router.post('/', route(async (req, res) => {
  const contract = await findContract(req, req.body.contract);
  if (!contract.renter) throw new HttpError(400, 'No tenant has joined this contract yet');
  const receiver = contract.owner.equals(req.user._id) ? contract.renter : contract.owner;
  const content = text(req.body.content, 'Message', { max: 2000 });
  const message = await Message.create({ contract: contract._id, sender: req.user._id, receiver, content });
  res.status(201).json({ id: message._id });
}));

router.post('/:id/read', route(async (req, res) => {
  const message = await Message.findOneAndUpdate({ _id: req.params.id, receiver: req.user._id }, { read: true });
  if (!message) throw new HttpError(404, 'Message not found');
  res.status(204).end();
}));

module.exports = router;
