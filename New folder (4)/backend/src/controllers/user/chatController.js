const chatService = require('../../services/chat/chatService');

const listRooms = async (req, res, next) => {
  try {
    const rooms = await chatService.listUserRooms(req.user.id);
    res.json({ success: true, data: rooms });
  } catch (error) {
    next(error);
  }
};

const getMessages = async (req, res, next) => {
  try {
    const { roomId } = req.params;
    const { limit, before } = req.query;
    const data = await chatService.getMessages(roomId, req.user.id, {
      limit: parseInt(limit, 10) || 50,
      before
    });
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

const startRestaurantChat = async (req, res, next) => {
  try {
    const { restaurantId } = req.body;
    if (!restaurantId) {
      return res.status(400).json({ success: false, message: 'restaurantId required' });
    }
    const room = await chatService.getOrCreateRestaurantRoom(req.user.id, restaurantId);
    res.json({ success: true, data: room });
  } catch (error) {
    next(error);
  }
};

const startOrderChat = async (req, res, next) => {
  try {
    const { orderId } = req.body;
    if (!orderId) {
      return res.status(400).json({ success: false, message: 'orderId required' });
    }
    const room = await chatService.getOrCreateOrderRoom(req.user.id, orderId);
    res.json({ success: true, data: room });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  listRooms,
  getMessages,
  startRestaurantChat,
  startOrderChat
};
