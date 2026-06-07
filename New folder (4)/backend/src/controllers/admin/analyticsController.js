const analyticsService = require('../../services/admin/analyticsService');

const getOverview = async (req, res, next) => {
  try {
    const data = await analyticsService.getPlatformOverview();
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

const getRevenueCharts = async (req, res, next) => {
  try {
    const days = parseInt(req.query.days, 10) || 30;
    const data = await analyticsService.getRevenueAnalytics(days);
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

const getOrderStats = async (req, res, next) => {
  try {
    const data = await analyticsService.getOrderStats();
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

const getUserAnalytics = async (req, res, next) => {
  try {
    const days = parseInt(req.query.days, 10) || 30;
    const data = await analyticsService.getUserAnalytics(days);
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

const getRestaurantPerformance = async (req, res, next) => {
  try {
    const limit = parseInt(req.query.limit, 10) || 5;
    const data = await analyticsService.getRestaurantPerformance(limit);
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

const getAIInsights = async (req, res, next) => {
  try {
    const data = await analyticsService.getAIInsights();
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

const getActiveDeliveries = async (req, res, next) => {
  try {
    const data = await analyticsService.getActiveDeliveries();
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

const getDeliveryPerformance = async (req, res, next) => {
  try {
    const days = parseInt(req.query.days, 10) || 7;
    const data = await analyticsService.getDeliveryPerformance(days);
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getOverview,
  getRevenueCharts,
  getOrderStats,
  getUserAnalytics,
  getRestaurantPerformance,
  getAIInsights,
  getActiveDeliveries,
  getDeliveryPerformance
};
