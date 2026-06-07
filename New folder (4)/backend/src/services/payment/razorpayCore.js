const crypto = require('crypto');
const { getRazorpayClient } = require('../../utils/razorpayClient');

const verifyPaymentSignature = (orderId, paymentId, signature, secret) => {
  if (!secret || !signature) return false;
  const expected = crypto.createHmac('sha256', secret).update(`${orderId}|${paymentId}`).digest('hex');
  return expected === signature;
};

const verifyWebhookSignature = (body, signature, secret) => {
  if (!secret || !signature) return false;
  const expected = crypto.createHmac('sha256', secret).update(body).digest('hex');
  return expected === signature;
};

const verifySubscriptionSignature = (paymentId, subscriptionId, signature, secret) => {
  if (!secret || !signature) return false;
  const expected = crypto
    .createHmac('sha256', secret)
    .update(`${paymentId}|${subscriptionId}`)
    .digest('hex');
  return expected === signature;
};

const fetchPayment = async (paymentId) => {
  const client = getRazorpayClient();
  if (!client) throw new Error('Razorpay not configured');
  return client.payments.fetch(paymentId);
};

const createOrder = async ({ amount, receipt, notes }) => {
  const client = getRazorpayClient();
  if (!client) throw new Error('Razorpay not configured');
  return client.orders.create({
    amount: Math.round(amount * 100),
    currency: 'INR',
    receipt,
    notes
  });
};

module.exports = {
  verifyPaymentSignature,
  verifyWebhookSignature,
  verifySubscriptionSignature,
  fetchPayment,
  createOrder
};
