const express = require('express');
const analyticsController = require('../../controllers/admin/analyticsController');
const auth = require('../../middleware/auth');
const permit = require('../../middleware/roles');

const router = express.Router();

router.use(auth);
router.use(permit('admin'));

router.get('/overview', analyticsController.getOverview);
router.get('/revenue', analyticsController.getRevenueCharts);
router.get('/orders', analyticsController.getOrderStats);
router.get('/users', analyticsController.getUserAnalytics);
router.get('/restaurants', analyticsController.getRestaurantPerformance);
router.get('/ai-insights', analyticsController.getAIInsights);
router.get('/deliveries/active', analyticsController.getActiveDeliveries);
router.get('/deliveries/performance', analyticsController.getDeliveryPerformance);

module.exports = router;
