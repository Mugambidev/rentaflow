const Contract = require('../models/Contract');
const Message = require('../models/Message');
const Visitor = require('../models/Visitor');

const getDashboardData = async (req, res) => {
  try {
    const userId = req.user;

    const contracts = await Contract.find({
      $or: [{ owner: userId }, { renter: userId }],
      status: 'active',
    });
    const rentDue = contracts.reduce((total, contract) => total + contract.price, 0);

    const unreadMessages = await Message.countDocuments({
      receiver: userId,
      read: { $ne: true },
    });

    const visitorCount = await Visitor.countDocuments({
      contract: { $in: contracts.map(c => c._id) },
    });

    const contract = contracts.length > 0 ? contracts[0] : null;

    res.json({
      rentDue,
      messages: unreadMessages,
      visitors: visitorCount,
      contract: contract ? {
        id: contract._id,
        title: contract.title,
        price: contract.price,
        startDate: contract.startDate,
        endDate: contract.endDate,
        status: contract.status,
      } : null,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = { getDashboardData };