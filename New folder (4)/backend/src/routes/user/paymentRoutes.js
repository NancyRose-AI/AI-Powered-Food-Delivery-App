const express = require('express');
const router = express.Router();
const paymentController = require('../../controllers/user/paymentController');
const authMiddleware = require('../../middleware/auth');

router.post('/initiate', authMiddleware, paymentController.initiatePayment);
router.post('/verify', authMiddleware, paymentController.verifyPayment);
router.post('/error', authMiddleware, paymentController.handlePaymentError);
router.post('/:orderId/refund', authMiddleware, paymentController.refundOrder);

module.exports = router;
