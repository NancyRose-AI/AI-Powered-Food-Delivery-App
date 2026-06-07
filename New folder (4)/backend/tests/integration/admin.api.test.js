const request = require('supertest');
const { app } = require('../../src/server');
const { clearCollections } = require('../helpers/db');
const { registerAndLogin, authHeader } = require('../helpers/auth');
const { createRestaurantWithMenu } = require('../helpers/fixtures');
const Order = require('../../src/models/Order');

describe('Admin Analytics APIs (integration)', () => {
  let adminAuth;

  beforeEach(async () => {
    await clearCollections();
    adminAuth = await registerAndLogin(app, { email: 'admin@test.com', role: 'admin' });
  });

  describe('GET /api/admin/analytics/overview', () => {
    it('returns platform overview stats for admin', async () => {
      const res = await request(app)
        .get('/api/admin/analytics/overview')
        .set(authHeader(adminAuth.accessToken))
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('totalRevenue');
      expect(res.body.data).toHaveProperty('activeOrders');
    });

    it('returns 403 for non-admin user', async () => {
      const userAuth = await registerAndLogin(app, { email: 'user@test.com', role: 'user' });
      const res = await request(app)
        .get('/api/admin/analytics/overview')
        .set(authHeader(userAuth.accessToken))
        .expect(403);

      expect(res.body.message).toMatch(/forbidden/i);
    });
  });

  describe('GET /api/admin/analytics/revenue', () => {
    it('returns revenue chart data', async () => {
      const res = await request(app)
        .get('/api/admin/analytics/revenue?days=7')
        .set(authHeader(adminAuth.accessToken))
        .expect(200);

      expect(res.body.data.labels).toBeDefined();
      expect(res.body.data.revenue).toBeDefined();
    });
  });

  describe('GET /api/admin/analytics/deliveries/active', () => {
    it('returns active deliveries list', async () => {
      const { restaurant, food } = await createRestaurantWithMenu();
      await Order.create({
        userId: adminAuth.user.id,
        restaurantId: restaurant._id,
        items: [{ name: food.name, price: food.price, quantity: 1 }],
        total: food.price,
        status: 'out_for_delivery',
        deliveryAddress: 'Test Address'
      });

      const res = await request(app)
        .get('/api/admin/analytics/deliveries/active')
        .set(authHeader(adminAuth.accessToken))
        .expect(200);

      expect(res.body.data.length).toBeGreaterThanOrEqual(1);
      expect(res.body.data[0].status).toBe('out_for_delivery');
    });
  });

  describe('GET /api/admin/analytics/restaurants', () => {
    it('returns restaurant performance ranking', async () => {
      const res = await request(app)
        .get('/api/admin/analytics/restaurants')
        .set(authHeader(adminAuth.accessToken))
        .expect(200);

      expect(Array.isArray(res.body.data)).toBe(true);
    });
  });
});
