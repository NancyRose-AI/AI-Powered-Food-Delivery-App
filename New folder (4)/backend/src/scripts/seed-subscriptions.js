require('dotenv').config();
const mongoose = require('mongoose');
const SubscriptionPlan = require('../models/SubscriptionPlan');

const plans = [
  {
    name: 'Normal',
    description: 'Free plan with basic features',
    amount: 0,
    interval: 'monthly',
    benefits: [
      'Order food normally',
      'Access all restaurants',
      'Standard customer support'
    ],
    isActive: true
  },
  {
    name: 'Silver',
    description: 'Silver membership with free delivery',
    amount: 99,
    interval: 'monthly',
    benefits: [
      'Free delivery on eligible orders',
      'Extra coupons and discounts',
      'Faster customer support'
    ],
    isActive: true
  },
  {
    name: 'Gold',
    description: 'Gold membership with higher discounts',
    amount: 199,
    interval: 'monthly',
    benefits: [
      'Everything in Silver',
      'Higher discounts',
      'Priority order handling',
      'Premium offers'
    ],
    isActive: true
  },
  {
    name: 'Platinum',
    description: 'Platinum membership with VIP perks',
    amount: 299,
    interval: 'monthly',
    benefits: [
      'Everything in Gold',
      'Maximum discounts',
      'VIP support',
      'Exclusive partner deals',
      'Early access to new features'
    ],
    isActive: true
  }
];

const seedPlans = async () => {
  const uri = process.env.MONGO_URI;
  if (!uri) throw new Error('MONGO_URI is required');
  await mongoose.connect(uri);
  console.log('Connected to MongoDB');

  await SubscriptionPlan.deleteMany({});
  await SubscriptionPlan.insertMany(plans);

  console.log('Seeded subscription plans');
  await mongoose.disconnect();
};

seedPlans().catch(err => {
  console.error(err);
  process.exit(1);
});
