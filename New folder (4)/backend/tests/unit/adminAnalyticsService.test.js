const analyticsService = require('../../src/services/admin/analyticsService');
const Order = require('../../src/models/Order');
const User = require('../../src/models/User');
const { clearCollections } = require('../helpers/db');

describe('adminAnalyticsService (unit)', () => {
  afterEach(async () => {
    await clearCollections(['Order', 'User', 'Restaurant']);
  });

  describe('getPlatformOverview', () => {
    it('calculates correct totals', async () => {
      // Create some test data
      await User.create({ name: 'User 1', email: 'u1@t.com', passwordHash: 'pw', roles: ['user'], status: 'active' });
      await User.create({ name: 'Driver 1', email: 'd1@t.com', passwordHash: 'pw', roles: ['delivery'], status: 'active' });
      
      const res = await analyticsService.getPlatformOverview();
      
      expect(res.totalUsers).toBe(1);
      expect(res.activeDrivers).toBe(1);
      expect(res.totalRevenue).toBe(0);
    });
  });

  describe('getRevenueAnalytics', () => {
    it('formats chart data correctly', async () => {
      const data = await analyticsService.getRevenueAnalytics(7);
      expect(data.labels.length).toBe(7);
      expect(data.revenue.length).toBe(7);
      expect(data.orders.length).toBe(7);
    });
  });

  describe('getOrderStats', () => {
    it('returns status and payment breakdowns', async () => {
      const stats = await analyticsService.getOrderStats();
      expect(stats).toHaveProperty('statusBreakdown');
      expect(stats).toHaveProperty('paymentMethodBreakdown');
    });
  });
});
