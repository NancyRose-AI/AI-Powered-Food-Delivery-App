const express = require('express');
const router = express.Router();
const restaurantController = require('../../controllers/user/restaurantController');
const cartController = require('../../controllers/user/cartController');
const orderController = require('../../controllers/user/orderController');
const couponController = require('../../controllers/user/couponController');
const profileController = require('../../controllers/user/profileController');
const chatController = require('../../controllers/user/chatController');
const notificationController = require('../../controllers/user/notificationController');
const supportController = require('../../controllers/user/supportController');
const paymentRoutes = require('./paymentRoutes');
const trendingRoutes = require('./trendingRoutes');
const authMiddleware = require('../../middleware/auth');

// Restaurant routes
router.get('/restaurants', restaurantController.listRestaurants);
router.get('/restaurants/search', restaurantController.searchRestaurants);
router.get('/search', restaurantController.globalSearch);
router.get('/restaurants/nearby', restaurantController.getNearbyRestaurants);
router.get('/restaurants/categories', restaurantController.getCategories);
router.get('/restaurants/:restaurantId', restaurantController.getRestaurantDetails);
router.get('/foods/discovery', restaurantController.getFoodDiscovery);
router.get('/foods/top-rated', restaurantController.getTopRatedFoods);
router.get('/foods/search', restaurantController.searchFoods);
router.get('/foods/:foodId', restaurantController.getFoodDetails);
router.get('/recommendations', authMiddleware, restaurantController.getAIRecommendations);
router.use('/trending', trendingRoutes);

// Real-time: chat & notifications (REST complements Socket.IO)
router.get('/notifications', authMiddleware, notificationController.listNotifications);
router.put('/notifications/:id/read', authMiddleware, notificationController.markAsRead);
router.post('/notifications/read-all', authMiddleware, notificationController.markAllRead);
router.delete('/notifications/:id', authMiddleware, notificationController.deleteNotification);
router.post('/notifications/clear-all', authMiddleware, notificationController.clearAllNotifications);
router.put('/notifications/preferences', authMiddleware, notificationController.updateNotificationPreferences);
router.get('/chat/rooms', authMiddleware, chatController.listRooms);
router.get('/chat/rooms/:roomId/messages', authMiddleware, chatController.getMessages);
router.post('/chat/rooms/restaurant', authMiddleware, chatController.startRestaurantChat);
router.post('/chat/rooms/order', authMiddleware, chatController.startOrderChat);

// Cart routes
router.get('/cart', authMiddleware, cartController.getCart);
router.post('/cart/add', authMiddleware, cartController.addToCart);
router.post('/cart/remove', authMiddleware, cartController.removeFromCart);
router.post('/cart/update', authMiddleware, cartController.updateCartItem);
router.post('/cart/clear', authMiddleware, cartController.clearCart);
router.post('/cart/apply-coupon', authMiddleware, cartController.applyCoupon);
router.post('/cart/remove-coupon', authMiddleware, cartController.removeCoupon);
router.post('/cart/weather', authMiddleware, cartController.updateWeatherOverride);

// Coupon routes
router.get('/coupons', couponController.listCoupons);
router.post('/coupons/apply', authMiddleware, couponController.applyCoupon);
router.post('/coupons/remove', authMiddleware, couponController.removeCoupon);

// Profile routes
router.get('/profile', authMiddleware, profileController.getProfile);
router.put('/profile', authMiddleware, profileController.updateProfile);
router.get('/preferences', authMiddleware, profileController.getUserPreferences);
router.put('/preferences', authMiddleware, profileController.updateUserPreferences);
router.put('/profile/address', authMiddleware, profileController.updateCurrentAddress);

// Support routes
router.post('/support/tickets', authMiddleware, supportController.createTicket);
router.get('/support/tickets', authMiddleware, supportController.listTickets);
router.put('/support/tickets/:ticketId', authMiddleware, supportController.updateTicketStatus);

// Payment routes
router.use('/payments', paymentRoutes);

// Order routes
router.post('/orders', authMiddleware, orderController.createOrder);
router.get('/orders', authMiddleware, orderController.getOrderHistory);
router.get('/orders/stats', authMiddleware, orderController.getOrderStats);
router.get('/orders/:orderId', authMiddleware, orderController.getOrderDetails);
router.get('/orders/:orderId/tracking', authMiddleware, orderController.getOrderTracking);
router.get('/orders/:orderId/eta', authMiddleware, orderController.getAiEtaPrediction);
router.post('/orders/:orderId/rate', authMiddleware, orderController.rateOrder);
router.put('/orders/:orderId/cancel', authMiddleware, orderController.cancelOrder);

module.exports = router;
