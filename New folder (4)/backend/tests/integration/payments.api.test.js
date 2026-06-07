const request = require('supertest');
const { app } = require('../../src/server');
const Order = require('../../src/models/Order');
const SubscriptionPlan = require('../../src/models/SubscriptionPlan');
const { clearCollections } = require('../helpers/db');
const { registerAndLogin, authHeader } = require('../helpers/auth');
const { createRestaurantWithMenu, seedCartForUser } = require('../helpers/fixtures');
const { signPayment } = require('../helpers/razorpay');

jest.mock('../../src/services/payment/razorpayCore', () => {
  const actual = jest.requireActual('../../src/services/payment/razorpayCore');
  return {
    ...actual,
    createOrder: jest.fn().mockResolvedValue({ id: 'order_mock_rzp_123', amount: 50000, currency: 'INR' }),
    fetchPayment: jest.fn().mockResolvedValue({ id: 'pay_mock_456', status: 'captured' })
  };
});

describe('Payment APIs (integration)', () => {
  let auth;

  beforeEach(async () => {
    await clearCollections();
    auth = await registerAndLogin(app);
  });

  describe('POST /api/payments/orders/initiate', () => {
    it('initiates Razorpay order from cart', async () => {
      const { restaurant, food } = await createRestaurantWithMenu();
      await seedCartForUser(auth.user.id, { restaurant, food });

      const res = await request(app)
        .post('/api/payments/orders/initiate')
        .set(authHeader(auth.accessToken))
        .send({ deliveryAddress: '456 Payment Lane, Mumbai', notes: 'Test' })
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.razorpayOrder.id).toBe('order_mock_rzp_123');
      expect(res.body.data.order.payment.status).toBe('initiated');
    });

    it('returns 400 for empty cart', async () => {
      const res = await request(app)
        .post('/api/payments/orders/initiate')
        .set(authHeader(auth.accessToken))
        .send({ deliveryAddress: '456 Payment Lane' })
        .expect(400);

      expect(res.body.message).toMatch(/cart is empty/i);
    });
  });

  describe('POST /api/payments/orders/verify', () => {
    it('verifies payment with valid HMAC signature', async () => {
      const { restaurant, food } = await createRestaurantWithMenu();
      await seedCartForUser(auth.user.id, { restaurant, food });

      const initiate = await request(app)
        .post('/api/payments/orders/initiate')
        .set(authHeader(auth.accessToken))
        .send({ deliveryAddress: '456 Payment Lane' })
        .expect(200);

      const order = initiate.body.data.order;
      const razorpayOrderId = 'order_mock_rzp_123';
      const razorpayPaymentId = 'pay_mock_456';
      const razorpaySignature = signPayment(razorpayOrderId, razorpayPaymentId);

      await Order.findByIdAndUpdate(order._id, {
        'payment.razorpayOrderId': razorpayOrderId
      });

      const res = await request(app)
        .post('/api/payments/orders/verify')
        .set(authHeader(auth.accessToken))
        .send({
          orderId: order._id,
          razorpayOrderId,
          razorpayPaymentId,
          razorpaySignature
        })
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.order.status).toBe('confirmed');
      expect(res.body.data.order.payment.status).toBe('completed');
    });

    it('rejects invalid signature', async () => {
      const { restaurant, food } = await createRestaurantWithMenu();
      await seedCartForUser(auth.user.id, { restaurant, food });

      const initiate = await request(app)
        .post('/api/payments/orders/initiate')
        .set(authHeader(auth.accessToken))
        .send({ deliveryAddress: '456 Payment Lane' })
        .expect(200);

      const order = initiate.body.data.order;

      const res = await request(app)
        .post('/api/payments/orders/verify')
        .set(authHeader(auth.accessToken))
        .send({
          orderId: order._id,
          razorpayOrderId: 'order_mock_rzp_123',
          razorpayPaymentId: 'pay_bad',
          razorpaySignature: 'invalid_signature'
        })
        .expect(400);

      expect(res.body.message).toMatch(/verification failed/i);
    });
  });

  describe('POST /api/payments/orders/failed', () => {
    it('marks order payment as cancelled', async () => {
      const { restaurant, food } = await createRestaurantWithMenu();
      await seedCartForUser(auth.user.id, { restaurant, food });

      const initiate = await request(app)
        .post('/api/payments/orders/initiate')
        .set(authHeader(auth.accessToken))
        .send({ deliveryAddress: '456 Payment Lane' })
        .expect(200);

      const orderId = initiate.body.data.order._id;

      const res = await request(app)
        .post('/api/payments/orders/failed')
        .set(authHeader(auth.accessToken))
        .send({ orderId, error: 'User closed checkout' })
        .expect(200);

      expect(res.body.success).toBe(true);

      const updated = await Order.findById(orderId);
      expect(updated.status).toBe('cancelled');
      expect(updated.payment.status).toBe('failed');
    });
  });

  describe('GET /api/payments/subscriptions/plans', () => {
    it('lists active subscription plans', async () => {
      await SubscriptionPlan.create({
        name: 'FoodFlow Plus',
        amount: 99,
        interval: 'monthly',
        benefits: ['Free delivery'],
        isActive: true
      });

      const res = await request(app).get('/api/payments/subscriptions/plans').expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.length).toBeGreaterThanOrEqual(1);
    });
  });

  describe('GET /api/payments/logs', () => {
    it('requires authentication', async () => {
      await request(app).get('/api/payments/logs').expect(401);
    });

    it('returns payment logs for user', async () => {
      const { restaurant, food } = await createRestaurantWithMenu();
      await seedCartForUser(auth.user.id, { restaurant, food });

      await request(app)
        .post('/api/payments/orders/initiate')
        .set(authHeader(auth.accessToken))
        .send({ deliveryAddress: '456 Payment Lane' })
        .expect(200);

      const res = await request(app)
        .get('/api/payments/logs')
        .set(authHeader(auth.accessToken))
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
    });
  });
});
