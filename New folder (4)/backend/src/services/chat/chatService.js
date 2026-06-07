const ChatRoom = require('../../models/ChatRoom');
const ChatMessage = require('../../models/ChatMessage');
const Order = require('../../models/Order');
const Restaurant = require('../../models/Restaurant');

const buildRestaurantRoomKey = (restaurantId, userId) => `restaurant:${restaurantId}:user:${userId}`;
const buildOrderRoomKey = (orderId) => `order:${orderId}`;

const getOrCreateRestaurantRoom = async (userId, restaurantId) => {
  const restaurant = await Restaurant.findById(restaurantId);
  if (!restaurant) throw new Error('Restaurant not found');

  const roomKey = buildRestaurantRoomKey(restaurantId, userId);
  let room = await ChatRoom.findOne({ roomKey });
  if (!room) {
    const participants = [userId];
    if (restaurant.ownerId) participants.push(restaurant.ownerId);
    room = await ChatRoom.create({
      roomKey,
      type: 'restaurant',
      restaurantId,
      participants,
      lastMessage: '',
      lastMessageAt: new Date()
    });
  }
  return room.populate('restaurantId', 'name image');
};

const getOrCreateOrderRoom = async (userId, orderId) => {
  const order = await Order.findById(orderId).populate('restaurantId', 'name ownerId');
  if (!order) throw new Error('Order not found');
  if (order.userId.toString() !== userId.toString()) throw new Error('Unauthorized');

  const roomKey = buildOrderRoomKey(orderId);
  let room = await ChatRoom.findOne({ roomKey });
  if (!room) {
    const participants = [userId];
    const ownerId = order.restaurantId?.ownerId;
    if (ownerId) participants.push(ownerId);
    room = await ChatRoom.create({
      roomKey,
      type: 'order',
      orderId,
      restaurantId: order.restaurantId._id,
      participants,
      lastMessage: '',
      lastMessageAt: new Date()
    });
  }
  return room.populate(['restaurantId', 'orderId']);
};

const listUserRooms = async (userId) =>
  ChatRoom.find({ participants: userId })
    .sort({ lastMessageAt: -1 })
    .populate('restaurantId', 'name image')
    .populate('orderId', 'status total');

const getMessages = async (roomId, userId, { limit = 50, before } = {}) => {
  const room = await ChatRoom.findById(roomId);
  if (!room) throw new Error('Chat room not found');
  if (!room.participants.some((p) => p.toString() === userId.toString())) {
    throw new Error('Unauthorized');
  }

  const filter = { roomId: room._id };
  if (before) filter.createdAt = { $lt: new Date(before) };

  const messages = await ChatMessage.find(filter)
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean();

  return { room, messages: messages.reverse() };
};

const saveMessage = async ({ roomId, senderId, senderName, senderRole, message }) => {
  const room = await ChatRoom.findById(roomId);
  if (!room) throw new Error('Chat room not found');
  if (!room.participants.some((p) => p.toString() === senderId.toString())) {
    throw new Error('Unauthorized');
  }

  const doc = await ChatMessage.create({
    roomId,
    senderId,
    senderName,
    senderRole: senderRole || 'user',
    message: message.trim(),
    readBy: [senderId]
  });

  room.lastMessage = message.trim().slice(0, 200);
  room.lastMessageAt = new Date();
  await room.save();

  return { room, message: doc };
};

const markRoomRead = async (roomId, userId) => {
  await ChatMessage.updateMany(
    { roomId, readBy: { $ne: userId } },
    { $addToSet: { readBy: userId } }
  );
};

module.exports = {
  buildRestaurantRoomKey,
  buildOrderRoomKey,
  getOrCreateRestaurantRoom,
  getOrCreateOrderRoom,
  listUserRooms,
  getMessages,
  saveMessage,
  markRoomRead
};
