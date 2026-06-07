const { getQueue, createWorker } = require('../config/queues');
const { logger } = require('../config/logger');

const emailQueue = getQueue('email-queue');

// Initialize Worker
createWorker('email-queue', async (job) => {
  logger.info(`Processing job ${job.id}`);
  // Handle other jobs here
});

module.exports = { };
