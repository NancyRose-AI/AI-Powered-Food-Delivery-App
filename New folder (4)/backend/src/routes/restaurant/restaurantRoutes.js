const express = require('express');
const authMiddleware = require('../../middleware/auth');
const { requireRestaurantRole, attachRestaurant } = require('../../middleware/restaurantAuth');
const profileController = require('../../controllers/restaurant/profileController');
const menuController = require('../../controllers/restaurant/menuController');
const orderController = require('../../controllers/restaurant/orderController');
const analyticsController = require('../../controllers/restaurant/analyticsController');
const inventoryController = require('../../controllers/restaurant/inventoryController');

const router = express.Router();

router.use(authMiddleware, requireRestaurantRole, attachRestaurant);

router.get('/profile', profileController.getProfile);
router.put('/profile', profileController.updateProfile);

router.get('/menu', menuController.listMenu);
router.post('/menu', menuController.createItem);
router.put('/menu/:foodId', menuController.updateItem);
router.delete('/menu/:foodId', menuController.deleteItem);

router.get('/orders', orderController.listOrders);
router.get('/orders/:orderId', orderController.getOrder);
router.patch('/orders/:orderId/status', orderController.updateStatus);

router.get('/analytics/revenue', analyticsController.getRevenue);
router.get('/analytics/sales', analyticsController.getSalesChart);

router.get('/inventory', inventoryController.listInventory);
router.patch('/inventory/:foodId', inventoryController.updateStock);

module.exports = router;
