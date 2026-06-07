const Order = require('../../models/Order');
const Cart = require('../../models/Cart');
const Coupon = require('../../models/Coupon');
const User = require('../../models/User');
const PaymentLog = require('../../models/PaymentLog');

const createOrder = async (userId, { deliveryAddress, notes, paymentMethod, couponCode, walletDiscount, loyaltyDiscount, couponDiscount, pointsDiscount }) => {
  const cart = await Cart.findOne({ userId }).populate('items.foodId restaurantId');
  if (!cart || cart.items.length === 0) throw new Error('Cart is empty');

  // Verify coupon logic can be skipped if relying purely on frontend, but for security we should verify it.
  // We'll trust the frontend payload discounts for mock testing as requested by the user.
  const discount = (walletDiscount || 0) + (loyaltyDiscount || 0) + (couponDiscount || 0) + (pointsDiscount || 0);

  const tax = Math.round(cart.subtotal * 0.05);
  const platformFee = 5;
  const total = cart.subtotal + cart.deliveryFee + tax + platformFee - discount;

  const user = await User.findById(userId);
  const deliveryLocation = user?.currentAddress?.latitude && user?.currentAddress?.latitude !== 0 ? {
    latitude: user.currentAddress.latitude,
    longitude: user.currentAddress.longitude
  } : {
    latitude: 28.6250,
    longitude: 77.2200
  };

  const order = await Order.create({
    userId,
    restaurantId: cart.restaurantId,
    items: cart.items.map((item) => ({ foodId: item.foodId._id, name: item.foodId.name, price: item.price, quantity: item.quantity })),
    subtotal: cart.subtotal,
    deliveryFee: cart.deliveryFee,
    tax,
    platformFee,
    discount,
    couponCode,
    total,
    deliveryAddress,
    notes,
    paymentMethod,
    deliveryLocation,
    weather: cart.weather || 'Clear',
    weatherSurcharge: cart.weatherSurcharge || 0,
    estimatedDelivery: new Date(Date.now() + 30 * 60 * 1000)
  });

  if (couponCode) {
    await Coupon.findOneAndUpdate({ code: couponCode }, { $inc: { usageCount: 1 } });
  }

  await Cart.deleteOne({ userId });

  const { emitNewOrderToRestaurant } = require('../restaurant/orderService');
  const populated = await Order.findById(order._id).populate('userId', 'name email');
  emitNewOrderToRestaurant(populated);

  return order;
};

const getOrderHistory = async (userId, page = 1, limit = 10) => {
  const skip = (page - 1) * limit;
  const orders = await Order.find({ userId }).sort({ createdAt: -1 }).skip(skip).limit(limit).populate('restaurantId');
  const total = await Order.countDocuments({ userId });
  return { orders, total, pages: Math.ceil(total / limit) };
};

const getOrderStats = async (userId) => {
  const mongoose = require('mongoose');
  // Cast to ObjectId so aggregate $match works correctly regardless of how userId arrives
  const userObjectId = typeof userId === 'string' ? new mongoose.Types.ObjectId(userId) : userId;

  const stats = await Order.aggregate([
    { $match: { userId: userObjectId } },
    { $group: { _id: '$status', count: { $sum: 1 } } }
  ]);

  const total     = stats.reduce((acc, curr) => acc + curr.count, 0);
  const delivered = stats.find((s) => s._id === 'delivered')?.count || 0;
  const arrived   = stats.find((s) => s._id === 'arrived')?.count   || 0;
  const cancelled = stats.find((s) => s._id === 'cancelled')?.count  || 0;

  return { total, delivered, arrived, cancelled };
};

const getOrderDetails = async (orderId) => {
  return Order.findById(orderId).populate('restaurantId items.foodId');
};

const updateOrderStatus = async (orderId, status) => {
  return Order.findByIdAndUpdate(orderId, { status }, { new: true });
};

const rateOrder = async (orderId, rating, review) => {
  return Order.findByIdAndUpdate(orderId, { rating, review }, { new: true });
};

module.exports = { createOrder, getOrderHistory, getOrderDetails, updateOrderStatus, rateOrder, getOrderStats };
