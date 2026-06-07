process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test_jwt_secret_minimum_32_characters_long';
process.env.JWT_EXPIRES_IN = '15m';
process.env.MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/foodflow_test';
process.env.RAZORPAY_KEY_ID = process.env.RAZORPAY_KEY_ID || 'rzp_test_key';
process.env.RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET || 'test_razorpay_secret_for_hmac';
process.env.FRONTEND_URL = 'http://localhost:5173';

jest.setTimeout(30000);

jest.mock('../src/services/emailService', () => ({
  sendNotification: jest.fn().mockResolvedValue(true),
  sendSupportEmail: jest.fn().mockResolvedValue(true)
}));

jest.mock('../src/config/socket', () => ({
  initializeSocket: jest.fn(),
  getIO: jest.fn(() => null),
  emitOrderConfirmed: jest.fn()
}));

const mongoose = require('mongoose');

beforeAll(async () => {
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 10000
    });
  }
});

afterAll(async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  }
});
