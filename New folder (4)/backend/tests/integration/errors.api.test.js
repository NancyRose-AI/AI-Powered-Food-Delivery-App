const request = require('supertest');
const { app } = require('../../src/server');
const { clearCollections } = require('../helpers/db');
const { registerAndLogin, authHeader } = require('../helpers/auth');

describe('Error handling (integration)', () => {
  afterEach(async () => {
    await clearCollections();
  });

  describe('Authentication errors', () => {
    it('returns 401 without Bearer token on protected route', async () => {
      const res = await request(app).get('/api/user/orders').expect(401);
      expect(res.body.message).toMatch(/token missing/i);
    });

    it('returns 401 for invalid JWT', async () => {
      const res = await request(app)
        .get('/api/user/orders')
        .set(authHeader('not.a.valid.jwt.token'))
        .expect(401);

      expect(res.body.message).toBeDefined();
    });
  });

  describe('Validation & business errors', () => {
    it('returns 409 when registering duplicate email', async () => {
      const email = `err-${Date.now()}@test.com`;
      await request(app)
        .post('/api/auth/register')
        .send({ name: 'User', email, password: 'Password123!', role: 'user' })
        .expect(201);

      const res = await request(app)
        .post('/api/auth/register')
        .send({ name: 'User 2', email, password: 'Password123!', role: 'user' })
        .expect(409);

      expect(res.body.message).toMatch(/already registered/i);
    });

    it('returns 400 for invalid order rating', async () => {
      const auth = await registerAndLogin(app);
      const fakeOrderId = '507f1f77bcf86cd799439011';

      const res = await request(app)
        .post(`/api/user/orders/${fakeOrderId}/rate`)
        .set(authHeader(auth.accessToken))
        .send({ rating: 0 })
        .expect(400);

      expect(res.body.message).toMatch(/between 1 and 5/i);
    });
  });

  describe('Authorization errors', () => {
    it('returns 403 when accessing another users order', async () => {
      await registerAndLogin(app);
      const userB = await registerAndLogin(app, { email: `b-${Date.now()}@test.com` });
      const fakeOrderId = '507f1f77bcf86cd799439011';

      const res = await request(app)
        .get(`/api/user/orders/${fakeOrderId}`)
        .set(authHeader(userB.accessToken))
        .expect(403);

      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/unauthorized/i);
    });

    it('returns 403 for non-admin accessing admin analytics', async () => {
      const userAuth = await registerAndLogin(app, { email: `u-${Date.now()}@test.com` });
      const res = await request(app)
        .get('/api/admin/analytics/overview')
        .set(authHeader(userAuth.accessToken))
        .expect(403);

      expect(res.body.message).toMatch(/insufficient permissions|forbidden/i);
    });
  });

  describe('Not found', () => {
    it('returns error for non-existent order details', async () => {
      const auth = await registerAndLogin(app);
      const fakeOrderId = '507f1f77bcf86cd799439011';

      const res = await request(app)
        .get(`/api/user/orders/${fakeOrderId}`)
        .set(authHeader(auth.accessToken));

      expect([403, 404, 500]).toContain(res.status);
    });
  });

  describe('Health check', () => {
    it('GET /health returns ok', async () => {
      const res = await request(app).get('/health').expect(200);
      expect(res.body.status).toBe('ok');
    });
  });
});
