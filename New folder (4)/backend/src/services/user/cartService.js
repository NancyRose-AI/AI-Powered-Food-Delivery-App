const mongoose = require('mongoose');
const Cart = require('../../models/Cart');
const Food = require('../../models/Food');
const Restaurant = require('../../models/Restaurant');
const User = require('../../models/User');
const { calculateDistance, calculateDeliveryFee } = require('../../utils/deliveryCalculator');

const getWeatherSurcharge = (weather) => {
  switch (weather) {
    case 'Light Rain':
      return 20;
    case 'Heavy Rain':
      return 40;
    case 'Stormy':
    case 'Severe Storm':
    case 'Thunderstorm':
      return 60;
    default:
      return 0;
  }
};

const getAutomaticWeather = () => {
  const weathers = ['Clear', 'Partly Cloudy', 'Light Rain', 'Heavy Rain', 'Stormy'];
  const timeIndex = Math.floor(Date.now() / (10 * 60 * 1000)) % weathers.length;
  return weathers[timeIndex];
};

const recalculateCartTotals = async (cart, userId) => {
  if (!cart) return;
  if (!cart.items || cart.items.length === 0) {
    cart.subtotal = 0;
    cart.deliveryFee = 0;
    cart.tax = 0;
    cart.total = 0;
    cart.weather = 'Clear';
    cart.weatherSurcharge = 0;
    await cart.save();
    return;
  }

  const user = await User.findById(userId);
  const restaurant = await Restaurant.findById(cart.restaurantId);
  
  // Resolve weather (simulated override or automatic cycle)
  const weather = user?.preferences?.simulatedWeather || getAutomaticWeather();
  const weatherSurcharge = getWeatherSurcharge(weather);

  // Calculate base delivery fee based on distance
  let baseDeliveryFee = restaurant?.deliveryFee || 40;
  if (user?.currentAddress?.latitude && user?.currentAddress?.longitude && restaurant?.coordinates?.coordinates) {
    const [resLon, resLat] = restaurant.coordinates.coordinates;
    const distance = calculateDistance(user.currentAddress.latitude, user.currentAddress.longitude, resLat, resLon);
    baseDeliveryFee = calculateDeliveryFee(distance);
  }

  cart.weather = weather;
  cart.weatherSurcharge = weatherSurcharge;
  cart.deliveryFee = baseDeliveryFee + weatherSurcharge;
  
  cart.subtotal = cart.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  cart.tax = Math.round(cart.subtotal * 0.05);
  cart.total = cart.subtotal + cart.deliveryFee + cart.tax - (cart.discount || 0);
  
  await cart.save();
};

const getCart = async (userId) => {
  const queryUserId = new mongoose.Types.ObjectId(userId);
  let cart = await Cart.findOne({ userId: queryUserId }).populate('items.foodId restaurantId');
  if (!cart) {
    cart = await Cart.create({
      userId: queryUserId,
      items: [],
      subtotal: 0,
      deliveryFee: 0,
      tax: 0,
      total: 0,
      weather: 'Clear',
      weatherSurcharge: 0
    });
  } else {
    await recalculateCartTotals(cart, userId);
  }
  await cart.populate('items.foodId restaurantId');
  return cart;
};

const addToCart = async (userId, foodId, quantity, restaurantId, specialInstructions = '') => {
  const food = await Food.findById(foodId);
  if (!food) throw new Error('Food not found');

  const queryUserId = new mongoose.Types.ObjectId(userId);
  let cart = await Cart.findOne({ userId: queryUserId });

  if (!cart) {
    cart = await Cart.create({
      userId: queryUserId,
      restaurantId,
      items: [{ foodId, quantity, price: food.price, specialInstructions }]
    });
  } else {
    if (cart.restaurantId && cart.restaurantId.toString() !== restaurantId.toString()) {
      throw new Error('Items from different restaurants cannot be added together');
    }

    const existingItem = cart.items.find((item) => item.foodId.toString() === foodId.toString());
    if (existingItem) {
      existingItem.quantity += parseInt(quantity);
    } else {
      cart.items.push({ foodId, quantity, price: food.price, specialInstructions });
    }
  }

  await recalculateCartTotals(cart, userId);
  await cart.populate('items.foodId restaurantId');
  return cart;
};

const removeFromCart = async (userId, foodId) => {
  const queryUserId = new mongoose.Types.ObjectId(userId);
  const cart = await Cart.findOne({ userId: queryUserId });
  if (!cart) throw new Error('Cart not found');

  const targetId = foodId.toString();
  cart.items = cart.items.filter((item) => item.foodId.toString() !== targetId);

  if (cart.items.length === 0) {
    await cart.deleteOne();
    return null;
  }

  await recalculateCartTotals(cart, userId);
  await cart.populate('items.foodId restaurantId');
  return cart;
};

const updateCartItem = async (userId, foodId, quantity) => {
  const queryUserId = new mongoose.Types.ObjectId(userId);
  const cart = await Cart.findOne({ userId: queryUserId });
  if (!cart) throw new Error('Cart not found');

  const item = cart.items.find((i) => i.foodId.toString() === foodId.toString());
  if (!item) throw new Error('Item not in cart');

  item.quantity = parseInt(quantity);
  await recalculateCartTotals(cart, userId);
  await cart.populate('items.foodId restaurantId');
  return cart;
};

const clearCart = async (userId) => {
  await Cart.deleteOne({ userId: new mongoose.Types.ObjectId(userId) });
};

module.exports = { getCart, addToCart, removeFromCart, updateCartItem, clearCart, recalculateCartTotals };
