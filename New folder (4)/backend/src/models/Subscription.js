const mongoose = require('mongoose');

const subscriptionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    planId: { type: mongoose.Schema.Types.ObjectId, ref: 'SubscriptionPlan', required: true },
    razorpaySubscriptionId: String,
    razorpayPlanId: String,
    razorpayPaymentId: String,
    razorpayOrderId: String,
    status: {
      type: String,
      enum: ['created', 'authenticated', 'active', 'paused', 'cancelled', 'completed', 'expired'],
      default: 'created'
    },
    currentStart: Date,
    currentEnd: Date,
    endedAt: Date,
    shortUrl: String,
    amount: Number,
    currency: { type: String, default: 'INR' }
  },
  { timestamps: true }
);

subscriptionSchema.index({ userId: 1, status: 1 });

module.exports = mongoose.model('Subscription', subscriptionSchema);
