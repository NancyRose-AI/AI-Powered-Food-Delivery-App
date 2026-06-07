const couponService = require('../../services/user/couponService');

const listCoupons = async (req, res, next) => {
  try {
    const coupons = await couponService.listActiveCoupons();
    res.json({ success: true, data: coupons });
  } catch (error) {
    next(error);
  }
};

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

module.exports = { listCoupons, applyCoupon, removeCoupon };
