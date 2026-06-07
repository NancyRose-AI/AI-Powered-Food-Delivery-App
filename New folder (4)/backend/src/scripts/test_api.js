const mongoose = require('mongoose');
const { getOrderTracking, getAiEtaPrediction } = require('../controllers/user/orderController.js');
const User = require('../models/User.js');
const Order = require('../models/Order.js');
const Restaurant = require('../models/Restaurant.js');
require('dotenv').config();

async function test() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to DB');

  const orderId = '6a2532dfce540dde38566f61';
  const order = await Order.findById(orderId);
  if (!order) {
    console.error('Order not found!');
    await mongoose.disconnect();
    return;
  }

  console.log('Order userId:', order.userId);

  // Mock req, res, next
  const req = {
    params: { orderId },
    user: { id: order.userId.toString() }
  };

  const resTracking = {
    json: (data) => console.log('Tracking Response:', JSON.stringify(data, null, 2)),
    status: (code) => {
      console.log('Tracking Status:', code);
      return resTracking;
    }
  };

  const resEta = {
    json: (data) => console.log('ETA Response:', JSON.stringify(data, null, 2)),
    status: (code) => {
      console.log('ETA Status:', code);
      return resEta;
    }
  };

  const next = (err) => console.error('Next called with error:', err);

  console.log('--- Calling getOrderTracking ---');
  await getOrderTracking(req, resTracking, next);

  console.log('--- Calling getAiEtaPrediction ---');
  await getAiEtaPrediction(req, resEta, next);

  await mongoose.disconnect();
}

test().catch(console.error);
