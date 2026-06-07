const Coupon = require('../../models/Coupon');
const Cart = require('../../models/Cart');
const Restaurant = require('../../models/Restaurant');

const validateCoupon = async (code, userId) => {
  const coupon = await Coupon.findOne({ code: code.toUpperCase(), isActive: true });
  if (!coupon) throw new Error('Invalid coupon code');
  if (new Date() > coupon.expiryDate) throw new Error('Coupon has expired');
  if (coupon.usageLimit && coupon.usageCount >= coupon.usageLimit) throw new Error('Coupon usage limit reached');

  const cart = await Cart.findOne({ userId });
  if (!cart || cart.items.length === 0) throw new Error('Cart is empty');

  if (cart.subtotal < coupon.minOrderAmount) {
    throw new Error(`Minimum order amount is ₹${coupon.minOrderAmount}`);
  }

  if (coupon.applicableRestaurants?.length) {
    const allowed = coupon.applicableRestaurants.map((id) => id.toString());
    if (!allowed.includes(cart.restaurantId?.toString())) {
      throw new Error('Coupon not valid for this restaurant');
    }
  }

  if (coupon.applicableCuisines?.length && cart.restaurantId) {
    const restaurant = await Restaurant.findById(cart.restaurantId);
    const hasCuisine = restaurant?.cuisines?.some((c) => coupon.applicableCuisines.includes(c));
    if (!hasCuisine) throw new Error('Coupon not valid for this cuisine');
  }

  let discount =
    coupon.discountType === 'percentage'
      ? (cart.subtotal * coupon.discountValue) / 100
      : coupon.discountValue;

  if (coupon.maxDiscount) discount = Math.min(discount, coupon.maxDiscount);

  return { coupon, discount: Math.round(discount) };
};

const applyCouponToCart = async (userId, code) => {
  const { coupon, discount } = await validateCoupon(code, userId);
  const cart = await Cart.findOne({ userId });
  const tax = Math.round(cart.subtotal * 0.05);

  cart.couponCode = coupon.code;
  cart.discount = discount;
  cart.tax = tax;
  cart.total = cart.subtotal + cart.deliveryFee + tax - discount;
  await cart.save();

  return cart;
};

const removeCouponFromCart = async (userId) => {
  const cart = await Cart.findOne({ userId });
  if (!cart) throw new Error('Cart not found');

  const tax = Math.round(cart.subtotal * 0.05);
  cart.couponCode = undefined;
  cart.discount = 0;
  cart.tax = tax;
  cart.total = cart.subtotal + cart.deliveryFee + tax;
  await cart.save();

  return cart;
};

const listActiveCoupons = async () => {
  return Coupon.find({ isActive: true, expiryDate: { $gt: new Date() } })
    .select('code description discountType discountValue minOrderAmount maxDiscount expiryDate')
    .limit(20);
};

module.exports = { validateCoupon, applyCouponToCart, removeCouponFromCart, listActiveCoupons };
