const mongoose = require('mongoose');

const schema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  resource: { type: mongoose.Schema.Types.ObjectId, ref: 'Resource', required: true },
  status: {
    type: String,
    enum: ['Pending', 'Approved', 'Borrowed', 'Returned', 'Rejected', 'Cancelled'],
    default: 'Pending',
  },
  borrowedAt: Date,
  dueDate: Date,
  returnedAt: Date,
}, { timestamps: true });

module.exports = mongoose.model('Loan', schema);
