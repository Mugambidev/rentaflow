const mongoose = require('mongoose');

const visitorSchema = new mongoose.Schema({
  contract: { type: mongoose.Schema.Types.ObjectId, ref: 'Contract', required: true },
  visitorName: { type: String, required: true },
  visitDate: { type: Date, required: true },
  notes: { type: String },
});

module.exports = mongoose.model('Visitor', visitorSchema);