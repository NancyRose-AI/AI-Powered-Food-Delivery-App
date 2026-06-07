const authService = require('../../src/services/authService');
const User = require('../../src/models/User');
const { clearCollections } = require('../helpers/db');

describe('authService (unit)', () => {
  const phoneFor = () => `+91${Math.floor(1000000000 + Math.random() * 9000000000)}`;

  afterEach(async () => {
    await clearCollections(['User', 'Token']);
  });

  describe('register', () => {
    it('creates active user directly', async () => {
      const email = `unit-${Date.now()}@test.com`;
      const phone = phoneFor();
      const result = await authService.register({
        name: 'Unit User',
        email,
        phone,
        password: 'Password123!',
        role: 'user'
      });

      expect(result.email).toBe(email);
      expect(result.status).toBe('active');
    });

    it('rejects duplicate active email', async () => {
      const email = `active-${Date.now()}@test.com`;
      const phone = phoneFor();
      await authService.register({ name: 'User', email, phone, password: 'Password123!', role: 'user' });

      await expect(
        authService.register({ name: 'Dup', email, phone: phoneFor(), password: 'Password123!', role: 'user' })
      ).rejects.toMatchObject({ status: 409 });
    });
  });

  describe('login', () => {
    it('accepts active user immediately after register', async () => {
      const email = `login-${Date.now()}@test.com`;
      const phone = phoneFor();
      await authService.register({ name: 'Login User', email, phone, password: 'Password123!', role: 'user' });

      const tokens = await authService.login({ email, password: 'Password123!' });
      expect(tokens.accessToken).toBeDefined();
      expect(tokens.user.email).toBe(email);
    });

    it('rejects wrong password', async () => {
      const email = `wrongpw-${Date.now()}@test.com`;
      const phone = phoneFor();
      await authService.register({ name: 'User', email, phone, password: 'Password123!', role: 'user' });

      await expect(
        authService.login({ email, password: 'WrongPassword!' })
      ).rejects.toMatchObject({ status: 401 });
    });
  });

  describe('refreshToken', () => {
    it('requires token and issues new pair', async () => {
      await expect(authService.refreshToken(null)).rejects.toMatchObject({ status: 400 });

      const email = `refresh-${Date.now()}@test.com`;
      const phone = phoneFor();
      await authService.register({ name: 'User', email, phone, password: 'Password123!', role: 'user' });
      const { refreshToken } = await authService.login({ email, password: 'Password123!' });

      const refreshed = await authService.refreshToken(refreshToken);
      expect(refreshed.accessToken).toBeDefined();
      expect(refreshed.refreshToken).toBeDefined();
      expect(refreshed.refreshToken).not.toBe(refreshToken);
    });
  });

  describe('getProfile', () => {
    it('returns user without password hash', async () => {
      const email = `profile-${Date.now()}@test.com`;
      const phone = phoneFor();
      await authService.register({ name: 'Profile User', email, phone, password: 'Password123!', role: 'user' });
      const user = await User.findOne({ email });

      const profile = await authService.getProfile(user.id);
      expect(profile.email).toBe(email);
      expect(profile.passwordHash).toBeUndefined();
    });

    it('throws 404 for missing user', async () => {
      const fakeId = '507f1f77bcf86cd799439011';
      await expect(authService.getProfile(fakeId)).rejects.toMatchObject({ status: 404 });
    });
  });
});
