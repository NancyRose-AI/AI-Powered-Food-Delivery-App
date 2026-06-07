const mongoose = require('mongoose');
const Order = require('../models/Order.js');
require('dotenv').config();

async function check() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to DB');
  
  const orderId = '6a2532dfce540dde38566f61';
  if (!mongoose.Types.ObjectId.isValid(orderId)) {
    console.log('Invalid ObjectId format');
    await mongoose.disconnect();
    return;
  }
  const order = await Order.findById(orderId).populate('restaurantId');
  if (!order) {
    console.log('Order not found in database!');
  } else {
    console.log('Order found:', JSON.stringify(order, null, 2));
  }

  await mongoose.disconnect();
}

check().catch(console.error);
