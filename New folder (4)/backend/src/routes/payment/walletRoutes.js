const express = require('express');
const router = express.Router();
const walletController = require('../../controllers/walletController');
const authMiddleware = require('../../middleware/auth');

router.post('/create-order', authMiddleware, walletController.createOrder);
router.post('/verify-payment', authMiddleware, walletController.verifyPayment);
router.get('/balance', authMiddleware, walletController.getBalance);
router.get('/transactions', authMiddleware, walletController.getTransactions);

module.exports = router;
