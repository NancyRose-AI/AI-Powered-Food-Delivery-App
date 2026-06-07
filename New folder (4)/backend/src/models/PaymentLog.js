const mongoose = require('mongoose');

const paymentLogSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
    orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order' },
    subscriptionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Subscription' },
    invoiceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Invoice' },
    type: { type: String, enum: ['order', 'subscription', 'refund'], required: true },
    action: {
      type: String,
      enum: ['initiated', 'verified', 'failed', 'cancelled', 'refunded', 'webhook', 'invoice_generated'],
      required: true
    },
    status: { type: String, enum: ['pending', 'success', 'failed', 'refunded'], default: 'pending' },
    amount: { type: Number, required: true },
    currency: { type: String, default: 'INR' },
    razorpayOrderId: String,
    razorpayPaymentId: String,
    razorpaySubscriptionId: String,
    razorpayRefundId: String,
    razorpayEvent: String,
    message: String,
    metadata: { type: Object, default: {} },
    rawPayload: { type: Object }
  },
  { timestamps: true }
);

paymentLogSchema.index({ createdAt: -1 });
paymentLogSchema.index({ razorpayPaymentId: 1 });

module.exports = mongoose.model('PaymentLog', paymentLogSchema);
