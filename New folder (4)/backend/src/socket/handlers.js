const Order = require('../models/Order');
const chatService = require('../services/chat/chatService');
const { emitOrderStatus } = require('../services/socket/notificationEmitter');

const registerSocketHandlers = (io, socket) => {
  const userId = socket.user?.id;

  if (userId) {
    socket.join(`user-${userId}`);
    socket.emit('socket-authenticated', { userId, name: socket.user.name });
  }

  socket.on('join', (legacyUserId) => {
    const uid = userId || legacyUserId;
    if (uid) socket.join(`user-${uid}`);
  });

  socket.on('track-order', async (orderId) => {
    if (!orderId) return;
    socket.join(`order-${orderId}`);

    try {
      const order = await Order.findById(orderId).populate('restaurantId', 'name');
      if (!order) return;

      if (userId && order.userId.toString() !== userId) {
        const isRestaurant = socket.user?.roles?.includes('restaurant');
        const restId = order.restaurantId?._id?.toString();
        if (!isRestaurant) return;
        socket.join(`restaurant-${restId}`);
      }

      socket.emit('order-tracking-snapshot', {
        orderId,
        status: order.status,
        deliveryLocation: order.deliveryLocation,
        estimatedDelivery: order.estimatedDelivery,
        restaurantName: order.restaurantId?.name
      });
    } catch (err) {
      console.error('track-order error:', err.message);
    }
  });

  socket.on('join-restaurant', (restaurantId) => {
    if (!restaurantId) return;
    socket.join(`restaurant-${restaurantId}`);
    if (userId) socket.data.restaurantId = restaurantId;
  });

  socket.on('join-restaurant-public', (restaurantId) => {
    if (restaurantId) socket.join(`restaurant-public-${restaurantId}`);
  });

  socket.on('join-chat-room', async (roomId) => {
    if (!userId || !roomId) return;
    try {
      const { room } = await chatService.getMessages(roomId, userId, { limit: 1 });
      socket.join(`chat-${room._id}`);
      socket.emit('chat-room-joined', { roomId: room._id.toString(), roomKey: room.roomKey });
    } catch (err) {
      socket.emit('chat-error', { message: err.message });
    }
  });

  socket.on('send-chat-message', async ({ roomId, message }) => {
    if (!userId || !roomId || !message?.trim()) return;

    try {
      const senderRole = socket.user.roles?.includes('restaurant') ? 'restaurant' : 'user';
      const { room, message: doc } = await chatService.saveMessage({
        roomId,
        senderId: userId,
        senderName: socket.user.name,
        senderRole,
        message
      });

      const payload = {
        id: doc._id.toString(),
        roomId: room._id.toString(),
        senderId: userId,
        senderName: socket.user.name,
        senderRole,
        message: doc.message,
        createdAt: doc.createdAt
      };

      io.to(`chat-${room._id}`).emit('chat-message', payload);

      room.participants.forEach((participantId) => {
        const pid = participantId.toString();
        if (pid === userId) return;
        io.to(`user-${pid}`).emit('notification', {
          id: `chat-${doc._id}`,
          type: 'chat',
          title: 'New message',
          message: `${socket.user.name}: ${doc.message.slice(0, 80)}`,
          data: { roomId: room._id.toString() },
          timestamp: new Date().toISOString(),
          read: false
        });
        io.to(`user-${pid}`).emit('chat-room-updated', {
          roomId: room._id.toString(),
          lastMessage: doc.message,
          lastMessageAt: doc.createdAt
        });
      });
    } catch (err) {
      socket.emit('chat-error', { message: err.message });
    }
  });

  socket.on('chat-typing', ({ roomId, isTyping }) => {
    if (!roomId) return;
    socket.to(`chat-${roomId}`).emit('chat-typing', {
      roomId,
      userId,
      userName: socket.user?.name,
      isTyping: !!isTyping
    });
  });

  socket.on('mark-chat-read', async (roomId) => {
    if (!userId || !roomId) return;
    try {
      await chatService.markRoomRead(roomId, userId);
      socket.to(`chat-${roomId}`).emit('chat-read', { roomId, userId });
    } catch (err) {
      socket.emit('chat-error', { message: err.message });
    }
  });

  socket.on('update-order-status', async ({ orderId, status }) => {
    if (!orderId || !status) return;
    try {
      const order = await Order.findByIdAndUpdate(orderId, { status }, { new: true }).populate(
        'userId',
        'name email'
      );
      if (!order) return;

      const uid = order.userId?._id?.toString() || order.userId?.toString();
      const restId = order.restaurantId?.toString();

      io.to(`order-${orderId}`).emit('order-status-updated', { orderId, status, order });
      if (restId) {
        io.to(`restaurant-${restId}`).emit('restaurant-order-updated', { orderId, status, order });
      }
      if (uid) await emitOrderStatus(uid, orderId, status);
    } catch (err) {
      console.error('update-order-status error:', err.message);
    }
  });

  socket.on('update-delivery-location', async ({ orderId, latitude, longitude }) => {
    if (!orderId || latitude == null || longitude == null) return;

    try {
      const order = await Order.findByIdAndUpdate(
        orderId,
        { deliveryLocation: { latitude, longitude } },
        { new: true }
      );
      if (!order) return;

      const payload = {
        orderId,
        latitude,
        longitude,
        status: order.status,
        timestamp: new Date().toISOString()
      };
      io.to(`order-${orderId}`).emit('delivery-location-updated', payload);
    } catch (err) {
      console.error('delivery-location error:', err.message);
    }
  });

  socket.on('delivery-partner-location', ({ orderId, latitude, longitude }) => {
    socket.emit('update-delivery-location', { orderId, latitude, longitude });
  });
};

module.exports = { registerSocketHandlers };
