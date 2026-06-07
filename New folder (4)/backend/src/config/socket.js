const socketIO = require('socket.io');
const { authenticateSocket } = require('../socket/authenticate');
const { registerSocketHandlers } = require('../socket/handlers');
const { setIO, getIO } = require('../socket/io');
const { startOrderTrackingSimulation } = require('../utils/orderTracking');
const { allowedOrigins } = require('./cors');

const initializeSocket = (server) => {
  const io = socketIO(server, {
    cors: {
      origin: allowedOrigins,
      credentials: true
    }
  });

  io.use(authenticateSocket);
  setIO(io);

  io.on('connection', (socket) => {
    registerSocketHandlers(io, socket);

    socket.on('disconnect', () => {
      /* rooms cleaned automatically */
    });
  });

  return io;
};

const emitOrderConfirmed = (orderId, userId) => {
  const io = getIO();
  if (!io) return;
  startOrderTrackingSimulation(io, orderId, userId);
};

module.exports = { initializeSocket, getIO, emitOrderConfirmed };
