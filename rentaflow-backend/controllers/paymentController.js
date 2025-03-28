const Payment = require('../models/Payment');

const createPayment = async (req, res) => {
  const { contract, amount } = req.body;
  try {
    const payment = new Payment({
      contract,
      amount,
      user: req.user,
    });
    await payment.save();
    res.status(201).json(payment);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getPayments = async (req, res) => {
  try {
    const payments = await Payment.find({ user: req.user })
      .populate('contract', 'title price');
    res.json(payments);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const processPayment = async (req, res) => {
  const { method, amount, userId } = req.body;
  try {
    const payment = new Payment({
      contract: null,
      amount,
      user: userId,
      status: 'completed',
      method,
    });
    await payment.save();
    res.json({ paymentId: payment._id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const generateReceipt = async (req, res) => {
  const { paymentId } = req.params;
  try {
    const payment = await Payment.findById(paymentId);
    if (!payment) return res.status(404).json({ msg: 'Payment not found' });
    const receiptUrl = `https://rentaflow.example.com/receipts/${paymentId}.pdf`;
    res.json({ receiptUrl });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = { createPayment, getPayments, processPayment, generateReceipt };