const mongoose = require('mongoose');
const { logger } = require('../config/logger');

const errorHandler = (err, req, res, next) => {
  let status = err.status || 500;
  let message = err.message || 'Internal Server Error';

  if (err.code === 11000) {
    status = 400;
    message = 'Email or Phone already in use';
  } else if (err.code === 'EBADCSRFTOKEN') {
    status = 403;
    message = 'Invalid CSRF token';
  }

  // Identify if error is related to database/query/mongoose
  const isDatabaseError = 
    err instanceof mongoose.Error ||
    err.name?.includes('Mongo') ||
    err.message?.includes('database') ||
    err.message?.includes('connection') ||
    err.stack?.includes('mongoose') ||
    err.stack?.includes('mongodb');

  if (isDatabaseError) {
    logger.error(`DATABASE ERROR: ${req.method} ${req.originalUrl} - Status: ${status} - Message: ${message} - Stack: ${err.stack || err.message}`);
  } else if (status >= 500) {
    logger.error(`API FAILURE (5xx): ${req.method} ${req.originalUrl} - Status: ${status} - Message: ${message} - Stack: ${err.stack || err.message}`);
  } else {
    logger.warn(`API FAILURE (${status}): ${req.method} ${req.originalUrl} - Message: ${message}`);
  }

  res.status(status).json({ success: false, message });
};

module.exports = errorHandler;

