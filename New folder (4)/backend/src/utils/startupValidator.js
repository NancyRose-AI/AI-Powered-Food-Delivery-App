const mongoose = require('mongoose');
const { logger } = require('../config/logger');

/**
 * Validates database integrity and schema compatibility on startup.
 */
const verifyStartupData = async () => {
  try {
    const db = mongoose.connection.db;
    if (!db) {
      logger.error('Startup validation failed: MongoDB connection not active.');
      return false;
    }

    logger.info('--- RUNNING DATABASE STARTUP VALIDATION ---');

    // List all collections
    const collections = await db.listCollections().toArray();
    const collectionNames = collections.map((c) => c.name);
    logger.info(`Available Collections: ${collectionNames.join(', ')}`);

    const foodsExist = collectionNames.includes('foods');
    const restaurantsExist = collectionNames.includes('restaurants');

    if (!foodsExist) {
      logger.error('Startup validation error: "foods" collection is missing/not accessible!');
    }
    if (!restaurantsExist) {
      logger.error('Startup validation error: "restaurants" collection is missing/not accessible!');
    }

    if (foodsExist && restaurantsExist) {
      const foodCount = await db.collection('foods').countDocuments();
      const restaurantCount = await db.collection('restaurants').countDocuments();

      logger.info(`Startup Validation: "foods" collection contains ${foodCount} records.`);
      logger.info(`Startup Validation: "restaurants" collection contains ${restaurantCount} records.`);

      if (foodCount === 0) {
        logger.warn('Data Integrity Warning: "foods" collection is empty!');
      }
      if (restaurantCount === 0) {
        logger.warn('Data Integrity Warning: "restaurants" collection is empty!');
      }

      // Verify schema expectations
      const sampleFood = await db.collection('foods').findOne({});
      const sampleRestaurant = await db.collection('restaurants').findOne({});

      if (sampleFood) {
        if (!('category' in sampleFood)) {
          logger.error('Schema Integrity Error: "foods" document is missing the required "category" field!');
        } else {
          logger.info('Schema Integrity Check: "foods" collection has "category" field as expected.');
        }
      }

      if (sampleRestaurant) {
        const expectedFields = ['name', 'address', 'coordinates'];
        const missingFields = expectedFields.filter((field) => !(field in sampleRestaurant));
        if (missingFields.length > 0) {
          logger.error(`Schema Integrity Error: "restaurants" document is missing required fields: ${missingFields.join(', ')}`);
        } else {
          logger.info('Schema Integrity Check: "restaurants" collection matches frontend expectations.');
        }
      }
      logger.info('--- DATABASE STARTUP VALIDATION COMPLETED ---');
      return true;
    } else {
      logger.error('Startup validation failed: core collections are missing.');
      return false;
    }
  } catch (error) {
    logger.error(`Database startup validation failed with error: ${error.message}`);
    return false;
  }
};

module.exports = { verifyStartupData };
