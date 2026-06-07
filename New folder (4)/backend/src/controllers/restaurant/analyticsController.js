const analyticsService = require('../../services/restaurant/analyticsService');

const getRevenue = async (req, res, next) => {
  try {
    const days = parseInt(req.query.days, 10) || 30;
    const data = await analyticsService.getRevenueAnalytics(req.restaurantId, days);
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

const getSalesChart = async (req, res, next) => {
  try {
    const days = parseInt(req.query.days, 10) || 7;
    const data = await analyticsService.getSalesChartData(req.restaurantId, days);
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

module.exports = { getRevenue, getSalesChart };
