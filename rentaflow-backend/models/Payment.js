const mongoose = require('mongoose');

// A tenant's report that they paid. It counts only once the landlord confirms it.
const paymentSchema = new mongoose.Schema({
  contract: { type: mongoose.Schema.Types.ObjectId, ref: 'Contract', required: true, index: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  amount: { type: Number, required: true },
  month: { type: String, required: true }, // The month the rent is for, as YYYY-MM
  method: { type: String, enum: ['mpesa', 'bank', 'cash'], required: true },
  reference: { type: String, default: '' },
  status: { type: String, enum: ['pending', 'confirmed', 'rejected'], default: 'pending' },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Payment', paymentSchema);
