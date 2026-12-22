const mongoose = require('mongoose');

const visitorSchema = new mongoose.Schema({
  contract: { type: mongoose.Schema.Types.ObjectId, ref: 'Contract', required: true, index: true },
  visitorName: { type: String, required: true },
  visitDate: { type: String, required: true }, // YYYY-MM-DD
  visitTime: { type: String, required: true }, // HH:MM
  notes: { type: String, default: '' },
});

module.exports = mongoose.model('Visitor', visitorSchema);
