const express = require('express');
const authController = require('../controllers/authController');
const authMiddleware = require('../middleware/auth');
const permit = require('../middleware/roles');
const validate = require('../middleware/validate');
const authValidation = require('../validations/authValidation');

const checkSubscriptionExpiry = require('../middleware/subscriptionCheck');

const router = express.Router();

router.post('/register', validate(authValidation.register), authController.register);
router.post('/login', validate(authValidation.login), authController.login);
router.post('/google', validate(authValidation.googleLogin), authController.googleLogin);
router.post('/refresh-token', authController.refreshToken);

router.get('/profile', authMiddleware, checkSubscriptionExpiry, authController.profile);

router.get('/admin-only', authMiddleware, permit('admin'), (req, res) => {
  res.json({ message: 'Admin access granted' });
});

module.exports = router;
