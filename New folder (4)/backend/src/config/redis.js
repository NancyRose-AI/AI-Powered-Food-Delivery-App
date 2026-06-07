const Redis = require('ioredis');
const { logger } = require('./logger');

// Mock Redis client for graceful fallback
const mockRedis = {
  get: async () => null,
  setex: async () => null,
  on: () => {},
};

let client;

const getRedisClient = () => {
  if (!client) {
    try {
      const redisOptions = {
        host: process.env.REDIS_HOST || '127.0.0.1',
        port: process.env.REDIS_PORT || 6379,
        password: process.env.REDIS_PASSWORD || undefined,
        lazyConnect: true,
        maxRetriesPerRequest: 0,
        enableOfflineQueue: false,
        retryStrategy: () => null,
      };

      client = new Redis(process.env.REDIS_URL || redisOptions);

      client.on('connect', () => {
        logger.info('Connected to Redis');
      });

      client.on('error', (err) => {
        logger.warn('Redis connection issue:', err.message);
      });
    } catch (err) {
      logger.error('Failed to initialize Redis client:', err);
      client = mockRedis;
    }
  }
  return client || mockRedis;
};

module.exports = { getRedisClient };
