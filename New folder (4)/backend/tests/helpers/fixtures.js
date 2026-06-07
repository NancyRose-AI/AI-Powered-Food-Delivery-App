const Restaurant = require('../../src/models/Restaurant');
const Food = require('../../src/models/Food');
const Cart = require('../../src/models/Cart');
const { hashPassword } = require('../../src/utils/hash');
const User = require('../../src/models/User');

const createRestaurantWithMenu = async (ownerOverrides = {}) => {
  const owner = await User.create({
    name: ownerOverrides.name || 'Test Owner',
    email: ownerOverrides.email || `owner-${Date.now()}@test.com`,
    passwordHash: await hashPassword('OwnerPass123!'),
    roles: ['restaurant', 'user'],
    status: 'active',
    otpVerified: true
  });

  const restaurant = await Restaurant.create({
    name: 'Test Kitchen',
    description: 'Test restaurant',
    rating: 4.5,
    cuisines: ['Indian'],
    image: 'https://example.com/img.jpg',
    deliveryTime: 30,
    deliveryFee: 25,
    isOpen: true,
    ownerId: owner._id
  });

  const food = await Food.create({
    restaurantId: restaurant._id,
    name: 'Test Biryani',
    price: 299,
    category: 'Main',
    rating: 4.6,
    isAvailable: true,
    stock: 50
  });

  return { owner, restaurant, food };
};

const seedCartForUser = async (userId, { restaurant, food, quantity = 2 }) => {
  const price = food.price;
  const subtotal = price * quantity;
  return Cart.create({
    userId,
    restaurantId: restaurant._id,
    items: [{ foodId: food._id, quantity, price }],
    subtotal,
    deliveryFee: restaurant.deliveryFee || 25,
    discount: 0,
    tax: Math.round(subtotal * 0.05),
    total: subtotal + (restaurant.deliveryFee || 25) + Math.round(subtotal * 0.05)
  });
};

module.exports = { createRestaurantWithMenu, seedCartForUser };
