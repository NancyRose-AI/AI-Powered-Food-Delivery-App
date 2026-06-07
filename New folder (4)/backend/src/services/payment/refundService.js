const Order = require('../../models/Order');
const Invoice = require('../../models/Invoice');
const { getRazorpayClient } = require('../../utils/razorpayClient');
const { createLog } = require('./paymentLogService');

const processRefund = async (userId, orderId, { amount, reason } = {}) => {
  const order = await Order.findOne({ _id: orderId, userId });
  if (!order) throw new Error('Order not found');

  const paymentId = order.payment?.razorpayPaymentId || order.paymentId;
  if (!paymentId) throw new Error('No Razorpay payment found for this order');

  if (order.payment?.status === 'refunded') throw new Error('Order already refunded');

  const refundAmount = amount || order.total;
  const client = getRazorpayClient();
  if (!client) throw new Error('Razorpay not configured');

  const refund = await client.payments.refund(paymentId, {
    amount: Math.round(refundAmount * 100),
    notes: { reason: reason || 'Customer requested', orderId: orderId.toString() }
  });

  order.payment.status = 'refunded';
  order.payment.refundId = refund.id;
  order.status = 'cancelled';
  await order.save();

  await Invoice.findOneAndUpdate({ orderId }, { status: 'refunded' });

  await createLog({
    userId,
    orderId,
    type: 'refund',
    action: 'refunded',
    status: 'refunded',
    amount: refundAmount,
    razorpayPaymentId: paymentId,
    razorpayRefundId: refund.id,
    message: reason || 'Refund processed',
    metadata: { refund }
  });

  return { order, refund };
};

module.exports = { processRefund };
