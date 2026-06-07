const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    restaurantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true },
    items: [
      {
        foodId: { type: mongoose.Schema.Types.ObjectId, ref: 'Food' },
        name: String,
        price: Number,
        quantity: Number
      }
    ],
    subtotal: { type: Number, required: true, default: 0 },
    deliveryFee: { type: Number, default: 0 },
    tax: { type: Number, default: 0 },
    discount: { type: Number, default: 0 },
    platformFee: { type: Number, default: 0 },
    couponCode: String,
    total: { type: Number, required: true, default: 0 },
    weather: { type: String, default: 'Clear' },
    weatherSurcharge: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'preparing', 'ready', 'out_for_delivery', 'arrived', 'delivered', 'cancelled'],
      default: 'pending'
    },
    deliveryAddress: { type: String, required: true },
    notes: String,
    paymentMethod: { type: String, enum: ['razorpay', 'wallet', 'cod'], default: 'razorpay' },
    paymentId: String,
    payment: {
      status: { type: String, enum: ['initiated', 'completed', 'failed', 'refunded'], default: 'initiated' },
      razorpayOrderId: String,
      razorpayPaymentId: String,
      refundId: String,
      completedAt: Date
    },
    estimatedDelivery: Date,
    deliveryPartnerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    deliveryLocation: {
      latitude: Number,
      longitude: Number
    },
    courierLocation: {
      latitude: Number,
      longitude: Number
    },
    rating: { type: Number, min: 1, max: 5 },
    review: String
  },
  { timestamps: true }
);

orderSchema.index({ userId: 1, createdAt: -1 });
orderSchema.index({ restaurantId: 1, status: 1 });

// Pre-save hook for COD auto-completion on arrived status
orderSchema.pre('save', async function (next) {
  if (this.isModified('status') && this.status === 'arrived') {
    if (this.paymentMethod === 'cod') {
      this.status = 'delivered';
      this.paymentId = `pay_COD_${this._id}`;
      this.payment = {
        status: 'completed',
        razorpayPaymentId: `pay_COD_${this._id}`,
        completedAt: new Date()
      };
      try {
        const { generateOrderInvoice } = require('../services/payment/invoiceService');
        await generateOrderInvoice(this, `pay_COD_${this._id}`);
      } catch (err) {
        console.error('Invoice generation failed in pre-save hook:', err);
      }
      try {
        const User = require('./User');
        await User.findByIdAndUpdate(this.userId, { $inc: { totalOrders: 1 } });
      } catch (err) {
        console.error('Incrementing user totalOrders failed in pre-save hook:', err);
      }
    } else {
      this.status = 'delivered';
    }
  }
  next();
});

// Pre-findOneAndUpdate hook for COD auto-completion on arrived status
orderSchema.pre('findOneAndUpdate', async function (next) {
  const update = this.getUpdate();
  if (update && (update.status === 'arrived' || (update.$set && update.$set.status === 'arrived'))) {
    try {
      const doc = await this.model.findOne(this.getQuery());
      if (doc) {
        const paymentMethod = doc.paymentMethod || (update.$set ? update.$set.paymentMethod : update.paymentMethod);
        if (paymentMethod === 'cod') {
          const statusVal = 'delivered';
          const payId = `pay_COD_${doc._id}`;
          const payObj = {
            status: 'completed',
            razorpayPaymentId: payId,
            completedAt: new Date()
          };

          if (update.status) {
            update.status = statusVal;
            update.paymentId = payId;
            update.payment = payObj;
          } else if (update.$set) {
            update.$set.status = statusVal;
            update.$set.paymentId = payId;
            update.$set.payment = payObj;
          }

          try {
            const { generateOrderInvoice } = require('../services/payment/invoiceService');
            const dummyOrder = {
              ...doc.toObject(),
              status: statusVal,
              paymentId: payId,
              payment: payObj
            };
            await generateOrderInvoice(dummyOrder, payId);
          } catch (err) {
            console.error('Invoice generation failed in pre-findOneAndUpdate hook:', err);
          }

          try {
            const User = require('./User');
            await User.findByIdAndUpdate(doc.userId, { $inc: { totalOrders: 1 } });
          } catch (err) {
            console.error('Incrementing user totalOrders failed in pre-findOneAndUpdate hook:', err);
          }
        } else {
          if (update.status) {
            update.status = 'delivered';
          } else if (update.$set) {
            update.$set.status = 'delivered';
          }
        }
      }
    } catch (err) {
      console.error('Error in pre-findOneAndUpdate hook:', err);
    }
  }
  next();
});

module.exports = mongoose.model('Order', orderSchema);

