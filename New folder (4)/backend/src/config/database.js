const mongoose = require('mongoose');
const { logger } = require('./logger');
const { verifyStartupData } = require('../utils/startupValidator');


const connectDatabase = async () => {
  // Ensure environment variables are loaded
  require('dotenv').config();

  console.log("MONGO_URI Loaded:", !!process.env.MONGO_URI);
  if (process.env.MONGO_URI) {
    const maskedUri = process.env.MONGO_URI.replace(/\/\/.*@/, '//***@');
    console.log(`Connection URI: ${maskedUri}`);
  }
  
  const uri = process.env.MONGO_URI;
  
  if (!uri) {
    logger.error('Database connection failed: MongoDB URI is missing.');
    throw new Error('MongoDB URI is required.');
  }

  const options = {
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 45000,
    family: 4
  };

  try {
    await mongoose.connect(uri, options);
    console.log('MongoDB Connected Successfully');
    logger.info('✓ MongoDB Connected');
    logger.info(`Database Name: ${mongoose.connection.name}`);
    
    // Run startup verification asynchronously
    verifyStartupData().catch(err => {
      logger.error(`Startup verification failed: ${err.message}`);
    });
  } catch (error) {
    console.error('Full MongoDB Connection Error Stack:', error.stack);
    logger.error(`MongoDB connection error: ${error.message}`);
    process.exit(1);
  }

  mongoose.connection.on('error', (err) => {
    logger.error(`MongoDB connection error: ${err.message}`);
  });

  mongoose.connection.on('disconnected', () => {
    logger.warn('MongoDB disconnected.');
  });
};

module.exports = connectDatabase;

