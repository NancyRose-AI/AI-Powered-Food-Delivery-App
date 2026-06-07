const mongoose = require('mongoose');

const subscriptionPlanSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    description: String,
    amount: { type: Number, required: true },
    currency: { type: String, default: 'INR' },
    interval: { type: String, enum: ['monthly', 'yearly'], default: 'monthly' },
    intervalCount: { type: Number, default: 1 },
    totalCount: { type: Number, default: 12 },
    benefits: [String],
    razorpayPlanId: String,
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model('SubscriptionPlan', subscriptionPlanSchema);
