const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true, unique: true },
    phone: { type: String, trim: true, unique: true, sparse: true },
    passwordHash: { type: String },
    googleId: { type: String, trim: true, sparse: true, unique: true },
    roles: { type: [String], enum: ['user', 'restaurant', 'delivery', 'admin'], default: ['user'] },
    status: { type: String, enum: ['pending', 'active', 'suspended'], default: 'active' },
    profileImage: { type: String },
    preferences: { type: Object, default: {} },
    refreshTokens: [{ token: String, createdAt: Date, expiresAt: Date }],
    savedFoods: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Food' }],
    savedRestaurants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant' }],
    currentAddress: {
      label: String,
      address: String,
      city: String,
      state: String,
      pincode: String,
      latitude: Number,
      longitude: Number
    },
    notificationPreferences: {
      orderUpdates: { type: Boolean, default: true },
      deliveryUpdates: { type: Boolean, default: true },
      promoOffers: { type: Boolean, default: true },
      loyaltyRewards: { type: Boolean, default: true },
      subscriptionNotifications: { type: Boolean, default: true },
      newRestaurantAlerts: { type: Boolean, default: true }
    },
    subscription: {
      plan: {
        type: String,
        enum: ['normal', 'silver', 'gold', 'platinum'],
        default: 'normal'
      },
      status: {
        type: String,
        enum: ['active', 'expired', 'cancelled'],
        default: 'active'
      },
      startDate: Date,
      endDate: Date,
      razorpayPaymentId: String,
      razorpayOrderId: String
    },
    walletBalance: {
      type: Number,
      default: 0
    },
    totalOrders: {
      type: Number,
      default: 0
    },
    paymentMethods: [
      {
        type: { type: String, enum: ['card', 'upi', 'wallet'], required: true },
        provider: String, // e.g., 'Visa', 'Razorpay', 'Google Pay'
        last4: String,
        upiId: String,
        isDefault: { type: Boolean, default: false },
        tokenId: String,
        createdAt: { type: Date, default: Date.now }
      }
    ]
  },
  { timestamps: true }
);

userSchema.index({ email: 1 });
userSchema.index({ phone: 1 });
userSchema.index({ googleId: 1 });
userSchema.index({ roles: 1 });
userSchema.index({ createdAt: -1 });

module.exports = mongoose.model('User', userSchema);
