const Contract = require('../models/Contract');

const createContract = async (req, res) => {
  const { title, price, startDate, endDate } = req.body;
  try {
    const contract = new Contract({
      title,
      owner: req.user,
      price,
      startDate,
      endDate,
    });
    await contract.save();
    res.status(201).json(contract);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getContracts = async (req, res) => {
  try {
    const contracts = await Contract.find({
      $or: [{ owner: req.user }, { renter: req.user }],
    });
    res.json(contracts);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const updateContract = async (req, res) => {
  const { id } = req.params;
  try {
    const contract = await Contract.findById(id);
    if (!contract) return res.status(404).json({ msg: 'Contract not found' });
    if (contract.owner.toString() !== req.user) {
      return res.status(403).json({ msg: 'Unauthorized' });
    }
    Object.assign(contract, req.body);
    await contract.save();
    res.json(contract);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const deleteContract = async (req, res) => {
  const { id } = req.params;
  try {
    const contract = await Contract.findById(id);
    if (!contract) return res.status(404).json({ msg: 'Contract not found' });
    if (contract.owner.toString() !== req.user) {
      return res.status(403).json({ msg: 'Unauthorized' });
    }
    await Contract.deleteOne({ _id: id });
    res.json({ msg: 'Contract deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = { createContract, getContracts, updateContract, deleteContract };