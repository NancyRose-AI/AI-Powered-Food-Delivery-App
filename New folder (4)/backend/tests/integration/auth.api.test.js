const request = require('supertest');
const { app } = require('../../src/server');
const Token = require('../../src/models/Token');
const { clearCollections } = require('../helpers/db');
const { registerAndLogin, authHeader } = require('../helpers/auth');

describe('Auth APIs (integration)', () => {
  afterEach(async () => {
    await clearCollections(['User', 'Token']);
  });

  describe('POST /api/auth/register', () => {
    it('registers a new user as active', async () => {
      const email = `reg-${Date.now()}@test.com`;
      const res = await request(app)
        .post('/api/auth/register')
        .send({ name: 'New User', email, phone: '+910000000000', password: 'Password123!', role: 'user' })
        .expect(201);

      expect(res.body.data.email).toBe(email);
      expect(res.body.data.status).toBe('active');
    });

    it('returns 409 for duplicate email', async () => {
      const email = `dup-${Date.now()}@test.com`;
      await request(app)
        .post('/api/auth/register')
        .send({ name: 'User One', email, phone: '+911111111111', password: 'Password123!', role: 'user' })
        .expect(201);

      const res = await request(app)
        .post('/api/auth/register')
        .send({ name: 'User Two', email, phone: '+912222222222', password: 'Password123!', role: 'user' })
        .expect(409);

      expect(res.body.message).toMatch(/already registered/i);
    });
  });

  describe('POST /api/auth/login', () => {
    it('logs in immediately after register', async () => {
      const { accessToken, email } = await registerAndLogin(app);
      expect(accessToken).toBeDefined();

      const profile = await request(app)
        .get('/api/auth/profile')
        .set(authHeader(accessToken))
        .expect(200);

      expect(profile.body.email).toBe(email);
    });
  });

  describe('POST /api/auth/refresh-token', () => {
    it('refreshes access token', async () => {
      const { refreshToken } = await registerAndLogin(app);
      const res = await request(app)
        .post('/api/auth/refresh-token')
        .send({ refreshToken })
        .expect(200);

      expect(res.body.accessToken).toBeDefined();
      expect(res.body.refreshToken).toBeDefined();
    });
  });

  describe('GET /api/auth/profile', () => {
    it('requires authentication', async () => {
      const res = await request(app).get('/api/auth/profile').expect(401);
      expect(res.body.message).toMatch(/token missing/i);
    });
  });
});
