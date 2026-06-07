const {
  verifyPaymentSignature,
  verifyWebhookSignature
} = require('../../src/services/payment/razorpayCore');
const { signPayment } = require('../helpers/razorpay');

describe('razorpayCore (unit)', () => {
  const secret = 'test_razorpay_secret_for_hmac';

  it('verifies valid payment signature', () => {
    const orderId = 'order_test_abc';
    const paymentId = 'pay_test_xyz';
    const signature = signPayment(orderId, paymentId, secret);
    expect(verifyPaymentSignature(orderId, paymentId, signature, secret)).toBe(true);
  });

  it('rejects invalid payment signature', () => {
    expect(verifyPaymentSignature('o1', 'p1', 'bad_sig', secret)).toBe(false);
    expect(verifyPaymentSignature('o1', 'p1', null, secret)).toBe(false);
  });

  it('verifies webhook signature', () => {
    const body = JSON.stringify({ event: 'payment.captured' });
    const signature = require('crypto').createHmac('sha256', secret).update(body).digest('hex');
    expect(verifyWebhookSignature(body, signature, secret)).toBe(true);
    expect(verifyWebhookSignature(body, 'invalid', secret)).toBe(false);
  });
});
