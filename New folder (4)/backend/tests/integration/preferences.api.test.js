const request = require('supertest');
const { app } = require('../../src/server');
const { clearCollections } = require('../helpers/db');
const { registerAndLogin, authHeader } = require('../helpers/auth');

describe('User Preferences API (integration)', () => {
  afterEach(async () => {
    await clearCollections(['User', 'Token']);
  });

  it('updates preferences and persists changes without losing existing ones', async () => {
    const { accessToken } = await registerAndLogin(app);

    // Get current preferences
    const getRes1 = await request(app)
      .get('/api/user/preferences')
      .set(authHeader(accessToken))
      .expect(200);

    const initialPreferences = getRes1.body.data;
    expect(initialPreferences.orderUpdates).toBe(true);

    // Update only one preference
    const update = { orderUpdates: false };
    const putRes = await request(app)
      .put('/api/user/preferences')
      .set(authHeader(accessToken))
      .send(update)
      .expect(200);

    // Verify response
    expect(putRes.body.data.notificationPreferences.orderUpdates).toBe(false);
    // Ensure others are preserved
    expect(putRes.body.data.notificationPreferences.deliveryUpdates).toBe(true);

    // Verify persistence
    const getRes2 = await request(app)
      .get('/api/user/preferences')
      .set(authHeader(accessToken))
      .expect(200);

    expect(getRes2.body.data.orderUpdates).toBe(false);
    expect(getRes2.body.data.deliveryUpdates).toBe(true);
  });
});
