const request = require('supertest');

/**
 * Register and return login payload with accessToken (OTP removed).
 */
const registerAndLogin = async (app, overrides = {}) => {
  const email = overrides.email || `user-${Date.now()}@test.com`;
  const password = overrides.password || 'Password123!';
  const name = overrides.name || 'Test User';
  const phone = overrides.phone || `+91${Math.floor(1000000000 + Math.random() * 9000000000)}`;

  await request(app)
    .post('/api/auth/register')
    .send({ name, email, password, phone, role: overrides.role || 'user' })
    .expect(201);

  const loginRes = await request(app).post('/api/auth/login').send({ email, password }).expect(200);

  return {
    email,
    password,
    user: loginRes.body.user,
    accessToken: loginRes.body.accessToken,
    refreshToken: loginRes.body.refreshToken
  };
};

const authHeader = (token) => ({ Authorization: `Bearer ${token}` });

module.exports = { registerAndLogin, authHeader };
