const mongoose = require('mongoose');

const walletTransactionSchema = new mongoose.Schema(
  {
    amount: { type: Number, required: true },
    type: { type: String, enum: ['credit', 'debit'], required: true },
    status: { type: String, enum: ['pending', 'success', 'failed'], default: 'pending' },
    paymentId: { type: String },
    orderId: { type: String, required: true },
  },
  { _id: true, timestamps: true }
);

const walletSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    balance: { type: Number, default: 0 },
    transactions: [walletTransactionSchema]
  },
  { timestamps: true }
);

module.exports = mongoose.model('Wallet', walletSchema);
