const Order = require('../../models/Order');
const { verifyWebhookSignature } = require('./razorpayCore');
const { createLog } = require('./paymentLogService');
const { generateOrderInvoice } = require('./invoiceService');
const { handleWebhookSubscription } = require('./subscriptionService');
const { emitOrderConfirmed } = require('../../config/socket');

const handleWebhook = async (rawBody, signature) => {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET || process.env.RAZORPAY_KEY_SECRET;
  if (!verifyWebhookSignature(rawBody, signature, secret)) {
    throw new Error('Invalid webhook signature');
  }

  const payload = JSON.parse(rawBody);
  const event = payload.event;

  await createLog({
    type: 'order',
    action: 'webhook',
    status: 'pending',
    amount: 0,
    razorpayEvent: event,
    message: `Webhook received: ${event}`,
    rawPayload: payload,
    metadata: { event }
  });

  if (event === 'payment.captured') {
    const payment = payload.payload.payment.entity;
    const orderId = payment.notes?.orderId;

    if (orderId) {
      const order = await Order.findByIdAndUpdate(
        orderId,
        {
          paymentId: payment.id,
          status: 'confirmed',
          payment: {
            razorpayOrderId: payment.order_id,
            razorpayPaymentId: payment.id,
            status: 'completed',
            completedAt: new Date()
          }
        },
        { new: true }
      );

      if (order) {
        await createLog({
          userId: order.userId,
          orderId: order._id,
          type: 'order',
          action: 'webhook',
          status: 'success',
          amount: payment.amount / 100,
          razorpayPaymentId: payment.id,
          razorpayOrderId: payment.order_id,
          razorpayEvent: event,
          message: 'Payment captured via webhook',
          rawPayload: payload
        });
        await generateOrderInvoice(order, payment.id);
        const { emitNewOrderToRestaurant } = require('../restaurant/orderService');
        emitNewOrderToRestaurant(order);
        emitOrderConfirmed(order._id.toString(), order.userId.toString());
      }
    }
  }

  if (event.startsWith('subscription.')) {
    await handleWebhookSubscription(payload);
  }

  if (event === 'refund.created') {
    const refund = payload.payload.refund.entity;
    await createLog({
      type: 'refund',
      action: 'webhook',
      status: 'refunded',
      amount: refund.amount / 100,
      razorpayPaymentId: refund.payment_id,
      razorpayRefundId: refund.id,
      razorpayEvent: event,
      message: 'Refund created via webhook',
      rawPayload: payload
    });
  }

  return { received: true, event };
};

module.exports = { handleWebhook };
