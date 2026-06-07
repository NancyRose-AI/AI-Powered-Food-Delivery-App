// server entry
console.log("STARTING SERVER WITH WEATHER SURCHARGES - RESTART");
const http = require('http');
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const xss = require('xss-clean');
const cookieParser = require('cookie-parser');
const morgan = require('morgan');
const dotenv = require('dotenv');
const path = require('path');
const swaggerUi = require('swagger-ui-express');
const mongoose = require('mongoose');

console.log("Loading dotEnv");
dotenv.config({ path: path.resolve(__dirname, '../.env') });
console.log("dotEnv loaded");

const connectDatabase = require('./config/database');
const { initializeSocket } = require('./config/socket');
const swaggerDocument = require('./config/swagger');
const { logger } = require('./config/logger');
const { corsOptions } = require('./config/cors');
const limiter = require('./middleware/rateLimiter');
const errorHandler = require('./middleware/errorHandler');
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/user/userRoutes');
const restaurantRoutes = require('./routes/restaurant/restaurantRoutes');
const paymentRoutes = require('./routes/payment/paymentRoutes');
const paymentMethodRoutes = require('./routes/payment/paymentMethodRoutes');
const walletRoutes = require('./routes/payment/walletRoutes');
const legacyPaymentRoutes = require('./routes/user/paymentRoutes');
const adminRoutes = require('./routes/admin/analyticsRoutes');
const membershipRoutes = require('./routes/admin/membershipRoutes');
const paymentController = require('./controllers/payment/paymentController');

const app = express();
const server = http.createServer(app);

app.use(helmet());
app.use(cors(corsOptions));
app.options('*', cors(corsOptions));

app.post(
  '/api/payments/webhook',
  express.raw({ type: 'application/json' }),
  (req, res, next) => {
    req.rawBody = req.body.toString('utf8');
    return paymentController.webhook(req, res, next);
  }
);

app.use(xss());
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));
app.use(cookieParser());
app.set('trust proxy', 1);
app.use(morgan('combined', { stream: { write: (message) => logger.info(message.trim()) } }));

// Only apply rate limiting to authentication routes
app.use('/api/auth', limiter);

app.post('/api/client-error', (req, res) => {
  logger.error('CLIENT JS ERROR: ' + JSON.stringify(req.body));
  res.sendStatus(200);
});

app.get('/health', (req, res) => {
  const connectionStates = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting'
  };
  const dbState = mongoose.connection.readyState;
  res.json({ 
    status: dbState === 1 ? 'ok' : 'degraded', 
    service: 'foodflow-api', 
    uptime: process.uptime(),
    database: connectionStates[dbState] || 'unknown'
  });
});

const healthRoutes = require('./routes/healthRoutes');

// ... existing code

app.use('/api/health', healthRoutes);
app.get('/api/health', async (req, res) => {
  const connectionStates = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting'
  };

  const dbState = mongoose.connection.readyState;
  const dbStatus = connectionStates[dbState] || 'unknown';

  let dbDetails = {
    status: dbStatus,
    readyState: dbState,
    responsive: false
  };

  let apiStatus = 'ok';

  if (dbState === 1) {
    try {
      const db = mongoose.connection.db;
      if (db) {
        await mongoose.connection.db.admin().ping();
        dbDetails.responsive = true;

        const collections = await db.listCollections().toArray();
        const collectionNames = collections.map(c => c.name);

        dbDetails.collections = {
          foods: collectionNames.includes('foods') ? await db.collection('foods').countDocuments() : 0,
          restaurants: collectionNames.includes('restaurants') ? await db.collection('restaurants').countDocuments() : 0
        };
      }
    } catch (err) {
      apiStatus = 'degraded';
      dbDetails.responsive = false;
      dbDetails.error = err.message;
    }
  } else {
    apiStatus = 'degraded';
  }

  res.status(apiStatus === 'ok' ? 200 : 503).json({
    status: apiStatus,
    server: {
      uptime: process.uptime(),
      memory: process.memoryUsage(),
      nodeVersion: process.version,
      environment: process.env.NODE_ENV || 'development'
    },
    mongodb: dbDetails
  });
});


app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

console.log("REGISTERING ROUTES");
app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes);
app.use('/api/restaurant', restaurantRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/payment-methods', paymentMethodRoutes);
app.use('/api/wallet', walletRoutes);
app.use('/api/payment', legacyPaymentRoutes);
app.use('/api/admin/analytics', adminRoutes);
app.use('/api/admin/memberships', membershipRoutes);
app.use('/api/admin', adminRoutes);

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/user', userRoutes);
app.use('/api/v1/restaurant', restaurantRoutes);
app.use('/api/v1/payments', paymentRoutes);
app.use('/api/v1/admin/analytics', adminRoutes);
app.use('/api/v1/admin/memberships', membershipRoutes);
app.use('/api/v1/admin', adminRoutes);
console.log("ROUTES REGISTERED");

app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` });
});

app.use(errorHandler);

const startServer = async () => {
  try {
    console.log("CONNECTING DATABASE");
    await connectDatabase();
    console.log("DATABASE CONNECTED");
    
    initializeSocket(server);

    const PORT = process.env.PORT || 4000;
    const host = process.env.NODE_ENV === 'production' ? '0.0.0.0' : '127.0.0.1';

    console.log("SERVER RUNNING");
    server.listen(PORT, host, () => {
      logger.info(`FoodFlow API running at http://${host}:${PORT}`);
      logger.info(`Swagger docs available at http://${host}:${PORT}/api/docs`);
      logger.info(`Environment: ${process.env.NODE_ENV || 'development'}`);
    });
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
};

if (require.main === module) {
  startServer();
}

module.exports = { app, server, startServer };
