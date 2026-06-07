const crypto = require('crypto');

const signPayment = (razorpayOrderId, razorpayPaymentId, secret = process.env.RAZORPAY_KEY_SECRET) =>
  crypto.createHmac('sha256', secret).update(`${razorpayOrderId}|${razorpayPaymentId}`).digest('hex');

module.exports = { signPayment };
