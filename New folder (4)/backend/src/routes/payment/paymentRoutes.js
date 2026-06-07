const express = require('express');
const authMiddleware = require('../../middleware/auth');
const paymentController = require('../../controllers/payment/paymentController');

const router = express.Router();

router.post('/orders/initiate', authMiddleware, paymentController.initiateOrderPayment);
router.post('/orders/verify', authMiddleware, paymentController.verifyPayment);
router.post('/orders/failed', authMiddleware, paymentController.paymentFailed);
router.post('/orders/:orderId/refund', authMiddleware, paymentController.refund);

router.get('/logs', authMiddleware, paymentController.getPaymentLogs);
router.get('/history', authMiddleware, paymentController.getPaymentHistory);
router.get('/invoices', authMiddleware, paymentController.getInvoices);
router.get('/invoices/:invoiceId', authMiddleware, paymentController.getInvoiceById);
router.get('/invoices/:invoiceId/download', authMiddleware, paymentController.downloadInvoice);

router.get('/subscriptions/plans', paymentController.listPlans);
router.get('/subscriptions', authMiddleware, paymentController.getSubscriptions);
router.post('/subscriptions', authMiddleware, paymentController.createSubscription);
router.post('/subscriptions/verify', authMiddleware, paymentController.verifySubscription);
router.post('/subscriptions/:subscriptionId/cancel', authMiddleware, paymentController.cancelSubscription);

module.exports = router;
