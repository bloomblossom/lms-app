const mongoose = require('mongoose');
const { TIME_SLOTS } = require('../config/constants');

const schema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: String, required: true },
  timeSlot: { type: String, enum: TIME_SLOTS, required: true },
  resources: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Resource' }],
  note: String,
  status: { type: String, enum: ['Booked', 'Completed', 'Cancelled'], default: 'Booked' },
}, { timestamps: true });

module.exports = mongoose.model('Visit', schema);
