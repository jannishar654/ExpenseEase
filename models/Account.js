const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  description: String,
  amount: Number,
  date: String,
  id: String
});

const accountSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true
  },
  userName: {
    type: String
  },
  userEmail: {
    type: String
  },
  balance: {
    type: Number,
    required: true
  },
  transactions: [transactionSchema]
});

module.exports = mongoose.model('Account', accountSchema);
