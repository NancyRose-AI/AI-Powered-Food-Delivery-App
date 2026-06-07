const express = require('express');
const router = express.Router();
const paymentMethodController = require('../../controllers/payment/paymentMethodController');
const authMiddleware = require('../../middleware/auth');

router.get('/', authMiddleware, paymentMethodController.getPaymentMethods);
router.post('/', authMiddleware, paymentMethodController.addPaymentMethod);
router.delete('/:id', authMiddleware, paymentMethodController.deletePaymentMethod);
router.put('/default/:id', authMiddleware, paymentMethodController.setDefaultPaymentMethod);

module.exports = router;
