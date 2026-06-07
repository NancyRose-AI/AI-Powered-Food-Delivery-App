const mongoose = require('mongoose');
const User = require('../models/User');
const Restaurant = require('../models/Restaurant');
require('dotenv').config();

async function check() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to DB');
  
  const users = await User.find({});
  console.log('--- USERS ---');
  users.forEach(u => {
    console.log(`Name: ${u.name}, Email: ${u.email}, Address:`, JSON.stringify(u.currentAddress));
  });

  const restaurants = await Restaurant.find({});
  console.log('--- RESTAURANTS ---');
  restaurants.forEach(r => {
    console.log(`Name: ${r.name}, Coordinates:`, JSON.stringify(r.coordinates));
  });

  await mongoose.disconnect();
}

check().catch(console.error);
