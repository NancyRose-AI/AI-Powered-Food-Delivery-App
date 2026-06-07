const cartService = require('../../services/user/cartService');

const getCart = async (req, res, next) => {
  try {
    const { id: userId } = req.user;
    const cart = await cartService.getCart(userId);
    res.json({ success: true, data: cart });
  } catch (error) {
    next(error);
  }
};

const addToCart = async (req, res, next) => {
  try {
    const { id: userId } = req.user;
    const { foodId, quantity, restaurantId, specialInstructions } = req.body;

    if (!foodId || !quantity || !restaurantId) {
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    const cart = await cartService.addToCart(userId, foodId, quantity, restaurantId, specialInstructions);
    res.json({ success: true, data: cart });
  } catch (error) {
    next(error);
  }
};

const removeFromCart = async (req, res, next) => {
  try {
    const { id: userId } = req.user;
    const { foodId } = req.body;

    const cart = await cartService.removeFromCart(userId, foodId);
    res.json({ success: true, data: cart, message: 'Item removed from cart' });
  } catch (error) {
    next(error);
  }
};

const updateCartItem = async (req, res, next) => {
  try {
    const { id: userId } = req.user;
    const { foodId, quantity } = req.body;
    const qty = parseInt(quantity);

    if (isNaN(qty) || qty < 1) {
      return res.status(400).json({ success: false, message: 'Quantity must be at least 1' });
    }

    const cart = await cartService.updateCartItem(userId, foodId, qty);
    res.json({ success: true, data: cart });
  } catch (error) {
    next(error);
  }
};

const clearCart = async (req, res, next) => {
  try {
    const { id: userId } = req.user;
    await cartService.clearCart(userId);
    res.json({ success: true, message: 'Cart cleared' });
  } catch (error) {
    next(error);
  }
};

const couponService = require('../../services/user/couponService');

const applyCoupon = async (req, res, next) => {
  try {
    const { code } = req.body;
    if (!code) return res.status(400).json({ success: false, message: 'Coupon code required' });
    const cart = await couponService.applyCouponToCart(req.user.id, code);
    res.json({ success: true, data: cart, message: 'Coupon applied' });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const removeCoupon = async (req, res, next) => {
  try {
    const cart = await couponService.removeCouponFromCart(req.user.id);
    res.json({ success: true, data: cart, message: 'Coupon removed' });
  } catch (error) {
    next(error);
  }
};

const updateWeatherOverride = async (req, res, next) => {
  try {
    const { id: userId } = req.user;
    const { weather } = req.body;

    if (!weather) {
      return res.status(400).json({ success: false, message: 'Weather value required' });
    }

    const User = require('../../models/User');
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    user.preferences = { ...user.preferences, simulatedWeather: weather };
    await user.save();

    const cart = await cartService.getCart(userId);
    res.json({ success: true, data: cart, message: `Weather simulated as: ${weather}` });
  } catch (error) {
    next(error);
  }
};

module.exports = { getCart, addToCart, removeFromCart, updateCartItem, clearCart, applyCoupon, removeCoupon, updateWeatherOverride };
