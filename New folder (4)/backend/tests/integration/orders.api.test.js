const request = require('supertest');
const { app } = require('../../src/server');
const Order = require('../../src/models/Order');
const { clearCollections } = require('../helpers/db');
const { registerAndLogin, authHeader } = require('../helpers/auth');
const { createRestaurantWithMenu, seedCartForUser } = require('../helpers/fixtures');

describe('Order APIs (integration)', () => {
  let auth;

  beforeEach(async () => {
    await clearCollections();
    auth = await registerAndLogin(app);
  });

  describe('POST /api/user/orders', () => {
    it('creates order with COD when cart has items', async () => {
      const { restaurant, food } = await createRestaurantWithMenu();
      await seedCartForUser(auth.user.id, { restaurant, food });

      const res = await request(app)
        .post('/api/user/orders')
        .set(authHeader(auth.accessToken))
        .send({
          deliveryAddress: '123 Test Street, Delhi',
          paymentMethod: 'cod',
          notes: 'Ring the bell'
        })
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.total).toBeGreaterThan(0);
      expect(res.body.data.status).toBe('confirmed');

      const dbOrder = await Order.findById(res.body.data._id);
      expect(dbOrder).toBeTruthy();
      expect(dbOrder.userId.toString()).toBe(auth.user.id);
    });

    it('returns 400 when delivery address is missing', async () => {
      const res = await request(app)
        .post('/api/user/orders')
        .set(authHeader(auth.accessToken))
        .send({ paymentMethod: 'cod' })
        .expect(400);

      expect(res.body.message).toMatch(/delivery address/i);
    });

    it('returns error when cart is empty', async () => {
      const res = await request(app)
        .post('/api/user/orders')
        .set(authHeader(auth.accessToken))
        .send({
          deliveryAddress: '123 Test Street',
          paymentMethod: 'cod'
        })
        .expect(500);

      expect(res.body.message).toMatch(/cart is empty/i);
    });
  });

  describe('GET /api/user/orders', () => {
    it('lists order history for authenticated user', async () => {
      const { restaurant, food } = await createRestaurantWithMenu();
      await seedCartForUser(auth.user.id, { restaurant, food });

      await request(app)
        .post('/api/user/orders')
        .set(authHeader(auth.accessToken))
        .send({ deliveryAddress: '123 Test St', paymentMethod: 'cod' })
        .expect(200);

      const res = await request(app)
        .get('/api/user/orders')
        .set(authHeader(auth.accessToken))
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.orders.length).toBeGreaterThanOrEqual(1);
    });
  });

  describe('GET /api/user/orders/:orderId', () => {
    it('returns order details for owner', async () => {
      const { restaurant, food } = await createRestaurantWithMenu();
      await seedCartForUser(auth.user.id, { restaurant, food });

      const created = await request(app)
        .post('/api/user/orders')
        .set(authHeader(auth.accessToken))
        .send({ deliveryAddress: '123 Test St', paymentMethod: 'cod' })
        .expect(200);

      const orderId = created.body.data._id;

      const res = await request(app)
        .get(`/api/user/orders/${orderId}`)
        .set(authHeader(auth.accessToken))
        .expect(200);

      expect(res.body.data._id).toBe(orderId);
    });

    it('returns 403 for another user order', async () => {
      const { restaurant, food } = await createRestaurantWithMenu();
      await seedCartForUser(auth.user.id, { restaurant, food });

      const created = await request(app)
        .post('/api/user/orders')
        .set(authHeader(auth.accessToken))
        .send({ deliveryAddress: '123 Test St', paymentMethod: 'cod' })
        .expect(200);

      const other = await registerAndLogin(app, { email: `other-${Date.now()}@test.com` });

      const res = await request(app)
        .get(`/api/user/orders/${created.body.data._id}`)
        .set(authHeader(other.accessToken))
        .expect(403);

      expect(res.body.message).toMatch(/unauthorized/i);
    });
  });

  describe('POST /api/user/orders/:orderId/rate', () => {
    it('rates a delivered order', async () => {
      const { restaurant, food } = await createRestaurantWithMenu();
      await seedCartForUser(auth.user.id, { restaurant, food });

      const created = await request(app)
        .post('/api/user/orders')
        .set(authHeader(auth.accessToken))
        .send({ deliveryAddress: '123 Test St', paymentMethod: 'cod' })
        .expect(200);

      const orderId = created.body.data._id;
      await Order.findByIdAndUpdate(orderId, { status: 'delivered' });

      const res = await request(app)
        .post(`/api/user/orders/${orderId}/rate`)
        .set(authHeader(auth.accessToken))
        .send({ rating: 5, review: 'Great food' })
        .expect(200);

      expect(res.body.data.rating).toBe(5);
    });

    it('returns 400 for invalid rating', async () => {
      const { restaurant, food } = await createRestaurantWithMenu();
      await seedCartForUser(auth.user.id, { restaurant, food });

      const created = await request(app)
        .post('/api/user/orders')
        .set(authHeader(auth.accessToken))
        .send({ deliveryAddress: '123 Test St', paymentMethod: 'cod' })
        .expect(200);

      const res = await request(app)
        .post(`/api/user/orders/${created.body.data._id}/rate`)
        .set(authHeader(auth.accessToken))
        .send({ rating: 10 })
        .expect(400);

      expect(res.body.message).toMatch(/between 1 and 5/i);
    });
  });
});
