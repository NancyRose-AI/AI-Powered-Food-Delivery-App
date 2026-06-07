const mongoose = require('mongoose');
const Order = require('../models/Order');
const User = require('../models/User');
require('dotenv').config();

async function check() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to DB');
  
  const user = await User.findOne({ email: 'nancyrose1710@gmail.com' });
  if (!user) {
    console.log('User not found');
    await mongoose.disconnect();
    return;
  }
  
  const orders = await Order.find({ userId: user._id }).sort({ createdAt: -1 });
  console.log('--- ORDERS ---');
  orders.forEach(o => {
    console.log(`ID: ${o._id}, Status: ${o.status}, Restaurant: ${o.restaurantId}, Total: ${o.totalAmount}`);
  });

  await mongoose.disconnect();
}

check().catch(console.error);
