const Visitor = require('../models/Visitor');
const Contract = require('../models/Contract');

const createVisitorLog = async (req, res) => {
  const { contract, visitorName, visitDate, notes } = req.body;
  try {
    const contractDoc = await Contract.findById(contract);
    if (!contractDoc) return res.status(404).json({ msg: 'Contract not found' });
    if (contractDoc.owner.toString() !== req.user && contractDoc.renter.toString() !== req.user) {
      return res.status(403).json({ msg: 'Unauthorized' });
    }

    const visitor = new Visitor({ contract, visitorName, visitDate, notes });
    await visitor.save();
    res.status(201).json(visitor);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getVisitorLogs = async (req, res) => {
  try {
    const userId = req.user;
    const contracts = await Contract.find({
      $or: [{ owner: userId }, { renter: userId }],
    });
    const visitors = await Visitor.find({
      contract: { $in: contracts.map(c => c._id) },
    }).sort('visitDate');
    res.json(visitors.map(visitor => ({
      id: visitor._id,
      name: visitor.visitorName,
      date: visitor.visitDate.toISOString().split('T')[0],
      time: visitor.visitDate.toTimeString().split(' ')[0],
    })));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const addVisitor = async (req, res) => {
  const { userId, name, date, time } = req.body;
  try {
    const contracts = await Contract.find({
      $or: [{ owner: userId }, { renter: userId }],
    });
    if (contracts.length === 0) return res.status(404).json({ msg: 'No contract found for this user' });

    const visitDate = new Date(`${date}T${time}`);
    const visitor = new Visitor({
      contract: contracts[0]._id,
      visitorName: name,
      visitDate,
    });
    await visitor.save();
    res.status(201).json({
      id: visitor._id,
      name: visitor.visitorName,
      date: visitor.visitDate.toISOString().split('T')[0],
      time: visitor.visitDate.toTimeString().split(' ')[0],
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const deleteVisitor = async (req, res) => {
  const { visitorId, userId } = req.body;
  try {
    const visitor = await Visitor.findById(visitorId);
    if (!visitor) return res.status(404).json({ msg: 'Visitor not found' });

    const contract = await Contract.findById(visitor.contract);
    if (!contract) return res.status(404).json({ msg: 'Contract not found' });
    if (contract.owner.toString() !== userId && contract.renter.toString() !== userId) {
      return res.status(403).json({ msg: 'Unauthorized' });
    }

    await Visitor.deleteOne({ _id: visitorId });
    res.json({ msg: 'Visitor deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = { createVisitorLog, getVisitorLogs, addVisitor, deleteVisitor };