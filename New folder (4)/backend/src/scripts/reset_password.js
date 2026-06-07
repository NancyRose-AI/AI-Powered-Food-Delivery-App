const mongoose = require('mongoose');
const User = require('../models/User');
const { hashPassword } = require('../utils/hash');
require('dotenv').config();

async function reset() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to DB');
  
  const email = 'nancyrose1710@gmail.com';
  const newPassword = 'Password123!';
  const passwordHash = await hashPassword(newPassword);
  
  const result = await User.updateOne(
    { email },
    { $set: { passwordHash, status: 'active', otpVerified: true } }
  );
  
  console.log('Updated user password:', result);
  await mongoose.disconnect();
}

reset().catch(console.error);
