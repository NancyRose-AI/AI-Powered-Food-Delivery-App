require('dotenv').config();
const mongoose = require('mongoose');
const Restaurant = require('../models/Restaurant');
const Food = require('../models/Food');
const Coupon = require('../models/Coupon');
const SubscriptionPlan = require('../models/SubscriptionPlan');
const User = require('../models/User');
const { hashPassword } = require('../utils/hash');

const restaurants = [
  {
    name: 'Spice Garden',
    description: 'Authentic North Indian flavors with a modern twist',
    rating: 4.6,
    cuisines: ['Indian', 'North Indian'],
    image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800',
    deliveryTime: 35,
    deliveryFee: 30,
    tags: ['biryani', 'curry', 'tandoor']
  },
  {
    name: 'Pizza Palace',
    description: 'Wood-fired pizzas and Italian classics',
    rating: 4.4,
    cuisines: ['Italian', 'Pizza'],
    image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800',
    deliveryTime: 25,
    deliveryFee: 25,
    tags: ['pizza', 'pasta'],
    offer: { isActive: true, discount: 25 }
  },
  {
    name: 'Sushi Express',
    description: 'Fresh sushi and Japanese bowls delivered fast',
    rating: 4.8,
    cuisines: ['Japanese', 'Sushi'],
    image: 'https://images.unsplash.com/photo-1579027989536-b7b1f875659b?w=800',
    deliveryTime: 40,
    deliveryFee: 50,
    tags: ['sushi', 'ramen']
  },
  {
    name: 'Burger Hub',
    description: 'Gourmet burgers, fries, and shakes',
    rating: 4.3,
    cuisines: ['American', 'Fast Food'],
    image: 'https://images.unsplash.com/photo-1552566626-52f8b828add9?w=800',
    deliveryTime: 20,
    deliveryFee: 20,
    tags: ['burger', 'fries'],
    status: 'active'
  }
];

const menuByCuisine = {
  Indian: [
    { name: 'Butter Chicken', price: 320, category: 'Main', isVegetarian: false, image: 'https://images.unsplash.com/photo-1603894584214-51e4241ade31?w=600' },
    { name: 'Paneer Tikka', price: 280, category: 'Starter', isVegetarian: true, image: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=600' },
    { name: 'Dal Makhani', price: 220, category: 'Main', isVegetarian: true, image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=600' },
    { name: 'Garlic Naan', price: 60, category: 'Bread', isVegetarian: true, image: 'https://images.unsplash.com/photo-1533777857889-4be7c70b33f7?w=600' }
  ],
  Italian: [
    { name: 'Margherita Pizza', price: 299, category: 'Pizza', isVegetarian: true, image: 'https://images.unsplash.com/photo-1574071318508-1cdbad80ad38?w=600' },
    { name: 'Pepperoni Feast', price: 399, category: 'Pizza', isVegetarian: false, image: 'https://images.unsplash.com/photo-1628840042765-356cda07504e?w=600' },
    { name: 'Alfredo Pasta', price: 350, category: 'Pasta', isVegetarian: true, image: 'https://images.unsplash.com/photo-1645112481338-356122bc9687?w=600' }
  ],
  Japanese: [
    { name: 'California Roll', price: 450, category: 'Sushi', isVegetarian: false, image: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=600' },
    { name: 'Salmon Nigiri', price: 520, category: 'Sushi', isVegetarian: false, image: 'https://images.unsplash.com/photo-1583623025817-d180a2221d0a?w=600' },
    { name: 'Miso Ramen', price: 380, category: 'Bowls', isVegetarian: true, image: 'https://images.unsplash.com/photo-1557872246-54aa30880362?w=600' }
  ],
  American: [
    { name: 'Classic Cheeseburger', price: 249, category: 'Burgers', isVegetarian: false, image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600' },
    { name: 'BBQ Bacon Burger', price: 329, category: 'Burgers', isVegetarian: false, image: 'https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?w=600' },
    { name: 'Crispy Fries', price: 99, category: 'Sides', isVegetarian: true, image: 'https://images.unsplash.com/photo-1630384060421-cb20d0e0649d?w=600' }
  ]
};

const seed = async () => {
  const uri = process.env.MONGO_URI;
  if (!uri) throw new Error('MONGO_URI is required');
  await mongoose.connect(uri);
  console.log('Connected to MongoDB');

  await Restaurant.deleteMany({});
  await Food.deleteMany({});
  await Coupon.deleteMany({});
  await SubscriptionPlan.deleteMany({});
  await User.deleteOne({ email: 'owner@spicegarden.com' });

  const owner = await User.create({
    name: 'Spice Garden Owner',
    email: 'owner@spicegarden.com',
    passwordHash: await hashPassword('Restaurant@123'),
    roles: ['restaurant', 'user'],
    status: 'active',
    otpVerified: true
  });

  const restaurantsWithOwner = restaurants.map((r, i) =>
    i === 0 ? { ...r, ownerId: owner._id, phone: '+91 98765 43210', email: 'owner@spicegarden.com' } : r
  );

  const createdRestaurants = await Restaurant.insertMany(restaurantsWithOwner);

  for (const restaurant of createdRestaurants) {
    const cuisineKey = restaurant.cuisines[0];
    const items = menuByCuisine[cuisineKey] || menuByCuisine.Indian;
    await Food.insertMany(
      items.map((item) => ({
        ...item,
        restaurantId: restaurant._id,
        image: item.image || `https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&sig=${item.name}`,
        rating: 4.2 + Math.random() * 0.6,
        tags: [item.category.toLowerCase()]
      }))
    );
  }

  await Coupon.insertMany([
    {
      code: 'WELCOME50',
      description: '50% off on your first order',
      discountType: 'percentage',
      discountValue: 50,
      minOrderAmount: 200,
      maxDiscount: 150,
      expiryDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
      usageLimit: 1000
    },
    {
      code: 'FLAT100',
      description: 'Flat ₹100 off',
      discountType: 'fixed',
      discountValue: 100,
      minOrderAmount: 400,
      expiryDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000)
    },
    {
      code: 'FREESHIP',
      description: '20% off delivery orders',
      discountType: 'percentage',
      discountValue: 20,
      minOrderAmount: 150,
      maxDiscount: 80,
      expiryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
    }
  ]);

  await SubscriptionPlan.insertMany([
    {
      name: 'FoodFlow Plus',
      description: 'Free delivery on all orders + exclusive deals',
      amount: 99,
      interval: 'monthly',
      totalCount: 12,
      benefits: ['Free delivery', '5% extra off', 'Priority support']
    },
    {
      name: 'FoodFlow Pro',
      description: 'Premium membership with maximum savings',
      amount: 999,
      interval: 'yearly',
      totalCount: 1,
      benefits: ['Free delivery', '10% off all orders', 'Early access to offers', 'No surge fees']
    }
  ]);

  console.log(`Seeded ${createdRestaurants.length} restaurants, foods, coupons, and subscription plans`);
  console.log('Restaurant owner login: owner@spicegarden.com / Restaurant@123');
  await mongoose.disconnect();
};

seed().catch((err) => {
  if (err.name === 'MongooseServerSelectionError') {
    console.error('\nMongoDB is not running. Start it first, then run: npm run seed\n');
    console.error('  - Local: install MongoDB and start the service on port 27017');
    console.error('  - Docker: docker compose up mongodb -d\n');
    console.error(`  Connection tried: ${process.env.MONGO_URI || 'mongodb://localhost:27017/fooddelivery'}\n`);
  } else {
    console.error(err);
  }
  process.exit(1);
});
