const Order = require('../../models/Order');
const Cart = require('../../models/Cart');
const User = require('../../models/User');
const { verifyPaymentSignature, fetchPayment } = require('./razorpayCore');
const { createLog } = require('./paymentLogService');
const { generateOrderInvoice } = require('./invoiceService');
const { emitOrderConfirmed } = require('../../config/socket');

const verifyOrderPayment = async (userId, { razorpayOrderId, razorpayPaymentId, razorpaySignature }) => {
  const isValid = verifyPaymentSignature(
    razorpayOrderId,
    razorpayPaymentId,
    razorpaySignature,
    process.env.RAZORPAY_KEY_SECRET
  );

  if (!isValid) {
    await createLog({
      userId,
      type: 'order',
      action: 'failed',
      status: 'failed',
      amount: 0,
      razorpayOrderId,
      razorpayPaymentId,
      message: 'Signature verification failed'
    });
    throw new Error('Payment verification failed');
  }

  // Signature is valid. Now safely create the order from the Cart.
  const cart = await Cart.findOne({ userId }).populate('items.foodId restaurantId');
  if (!cart?.items?.length) {
    throw new Error('Cannot create order, cart is empty');
  }

  const tax = Math.round(cart.subtotal * 0.05);
  const platformFee = 5;
  const totalClientDiscount = (cart.discount || 0); // Already set by initiateOrderPayment
  const total = cart.subtotal + cart.deliveryFee + tax + platformFee - totalClientDiscount;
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
    items: cart.items.map((item) => ({
      foodId: item.foodId._id,
      name: item.foodId.name,
      price: item.price,
      quantity: item.quantity
    })),
    subtotal: cart.subtotal,
    deliveryFee: cart.deliveryFee,
    tax,
    platformFee,
    discount: cart.discount || 0,
    couponCode: cart.couponCode || '',
    total,
    deliveryAddress: cart.deliveryAddress || 'Address missing',
    notes: cart.notes || '',
    paymentMethod: 'razorpay',
    status: 'confirmed',
    paymentId: razorpayPaymentId,
    payment: {
      razorpayOrderId,
      razorpayPaymentId,
      status: 'completed',
      completedAt: new Date()
    },
    deliveryLocation,
    estimatedDelivery: new Date(Date.now() + 30 * 60 * 1000)
  });

  // Increment total orders count for user profile tracking
  await User.findByIdAndUpdate(userId, { $inc: { totalOrders: 1 } });

  // Clear the Cart ONLY after successful order placement
  await Cart.deleteOne({ userId });

  let paymentDetails = null;
  try {
    paymentDetails = await fetchPayment(razorpayPaymentId);
  } catch {
    /* optional fetch */
  }

  const populatedOrder = await Order.findById(order._id).populate('userId', 'name email');

  await createLog({
    userId,
    orderId: order._id,
    type: 'order',
    action: 'verified',
    status: 'success',
    amount: total,
    razorpayOrderId,
    razorpayPaymentId,
    message: 'Payment verified successfully',
    metadata: { method: paymentDetails?.method }
  });

  const invoice = await generateOrderInvoice(populatedOrder, razorpayPaymentId);

  const { emitNewOrderToRestaurant } = require('../restaurant/orderService');
  emitNewOrderToRestaurant(populatedOrder);
  emitOrderConfirmed(populatedOrder._id.toString(), userId);

  return { order: populatedOrder, invoice };
};

module.exports = { verifyOrderPayment };
