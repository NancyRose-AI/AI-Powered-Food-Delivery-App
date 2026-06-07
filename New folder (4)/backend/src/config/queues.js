const { Queue, Worker } = require('bullmq');
const { getRedisClient } = require('./redis');
const { logger } = require('./logger');

const queues = {};

const getQueue = (name) => {
  if (!queues[name]) {
    queues[name] = new Queue(name, { connection: getRedisClient() });
    logger.info(`Queue initialized: ${name}`);
  }
  return queues[name];
};

const createWorker = (name, processor, options = {}) => {
  const worker = new Worker(name, processor, { 
    connection: getRedisClient(),
    ...options
  });

  worker.on('completed', (job) => {
    logger.info(`Job ${job.id} in queue ${name} completed`);
  });

  worker.on('failed', (job, err) => {
    logger.error(`Job ${job.id} in queue ${name} failed: ${err.message}`);
  });

  return worker;
};

module.exports = { getQueue, createWorker };
