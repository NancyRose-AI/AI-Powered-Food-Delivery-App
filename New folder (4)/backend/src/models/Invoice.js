const mongoose = require('mongoose');

const invoiceSchema = new mongoose.Schema(
  {
    invoiceNumber: { type: String, required: true, unique: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order' },
    subscriptionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Subscription' },
    type: { type: String, enum: ['order', 'subscription'], required: true },
    lineItems: [
      {
        description: String,
        quantity: Number,
        unitPrice: Number,
        amount: Number
      }
    ],
    subtotal: Number,
    tax: Number,
    discount: Number,
    total: { type: Number, required: true },
    currency: { type: String, default: 'INR' },
    paymentId: String,
    razorpayOrderId: String,
    status: { type: String, enum: ['paid', 'refunded', 'void'], default: 'paid' },
    billingAddress: String,
    customerName: String,
    customerEmail: String,
    issuedAt: { type: Date, default: Date.now },
    paidAt: Date
  },
  { timestamps: true }
);

invoiceSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('Invoice', invoiceSchema);
