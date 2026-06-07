const Order = require('../../models/Order');
const { getRazorpayClient } = require('../../utils/razorpayClient');
const { createOrder: createRzOrder, verifyPaymentSignature } = require('../payment/razorpayCore');
const { createLog } = require('../payment/paymentLogService');
const { generateOrderInvoice } = require('../payment/invoiceService');

const createRazorpayOrder = async (order) => {
  const razorpayOrder = await createRzOrder({
    amount: order.total,
    receipt: order._id.toString(),
    notes: { orderId: order._id.toString(), userId: order.userId.toString(), restaurantId: order.restaurantId?.toString() }
  });

  await createLog({
    userId: order.userId,
    orderId: order._id,
    type: 'order',
    action: 'initiated',
    status: 'pending',
    amount: order.total,
    razorpayOrderId: razorpayOrder.id,
    message: 'Razorpay order created'
  });

  return razorpayOrder;
};

const verifyRazorpayPayment = (razorpayOrderId, razorpayPaymentId, razorpaySignature, secret) =>
  verifyPaymentSignature(razorpayOrderId, razorpayPaymentId, razorpaySignature, secret);

const updateOrderWithPayment = async (orderId, paymentId, razorpayOrderId) => {
  const order = await Order.findByIdAndUpdate(
    orderId,
    {
      paymentId,
      status: 'confirmed',
      payment: {
        razorpayOrderId,
        razorpayPaymentId: paymentId,
        status: 'completed',
        completedAt: new Date()
      }
    },
    { new: true }
  ).populate('userId', 'name email');

  if (order) {
    await createLog({
      userId: order.userId._id || order.userId,
      orderId: order._id,
      type: 'order',
      action: 'verified',
      status: 'success',
      amount: order.total,
      razorpayOrderId,
      razorpayPaymentId: paymentId,
      message: 'Payment verified (legacy endpoint)'
    });
    await generateOrderInvoice(order, paymentId);
    const { emitNewOrderToRestaurant } = require('../restaurant/orderService');
    emitNewOrderToRestaurant(order);
  }
  return order;
};

const handlePaymentFailure = async (orderId) => {
  const order = await Order.findByIdAndUpdate(
    orderId,
    { status: 'cancelled', 'payment.status': 'failed' },
    { new: true }
  );
  if (order) {
    await createLog({
      userId: order.userId,
      orderId,
      type: 'order',
      action: 'failed',
      status: 'failed',
      amount: order.total,
      message: 'Payment failed'
    });
  }
  return order;
};

const refundPayment = async (paymentId, amount, userId, orderId) => {
  const client = getRazorpayClient();
  if (!client) throw new Error('Razorpay not configured');

  const refund = await client.payments.refund(paymentId, {
    amount: Math.round(amount * 100)
  });

  await createLog({
    userId,
    orderId,
    type: 'refund',
    action: 'refunded',
    status: 'refunded',
    amount,
    razorpayPaymentId: paymentId,
    razorpayRefundId: refund.id,
    message: 'Refund processed (legacy)'
  });

  return refund;
};

module.exports = {
  createRazorpayOrder,
  verifyRazorpayPayment,
  updateOrderWithPayment,
  handlePaymentFailure,
  refundPayment
};
