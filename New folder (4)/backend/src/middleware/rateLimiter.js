const rateLimit = require('express-rate-limit');
const { logger } = require('../config/logger');

const isDev = process.env.NODE_ENV !== 'production';

const limiter = rateLimit({
  windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS || 15 * 60 * 1000),
  max: isDev ? 0 : Number(process.env.RATE_LIMIT_MAX || 100), // 0 = unlimited in development
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => isDev, // Skip rate limiting entirely in development
  message: { message: 'Too many requests, please try again later.' },
  onLimitReached: (req, res, options) => {
    logger.warn(`Rate limit reached for IP: ${req.ip}, Path: ${req.path}`);
  }
});

module.exports = limiter;

