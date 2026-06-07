const Order = require('../../models/Order');
const Food = require('../../models/Food');
const { getIO } = require('../../socket/io');
const { emitOrderStatus } = require('../socket/notificationEmitter');

const listOrders = async (restaurantId, { status, page = 1, limit = 20 }) => {
  const filter = { restaurantId };
  if (status) filter.status = status;
  const skip = (page - 1) * limit;
  const [orders, total] = await Promise.all([
    Order.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).populate('userId', 'name email'),
    Order.countDocuments(filter)
  ]);
  return { orders, total, pages: Math.ceil(total / limit) };
};

const getOrder = async (restaurantId, orderId) =>
  Order.findOne({ _id: orderId, restaurantId }).populate('userId', 'name email');

const updateOrderStatus = async (restaurantId, orderId, status) => {
  const valid = ['confirmed', 'preparing', 'ready', 'out_for_delivery', 'arrived', 'delivered', 'cancelled'];
  if (!valid.includes(status)) throw new Error('Invalid status');

  const order = await Order.findOneAndUpdate({ _id: orderId, restaurantId }, { status }, { new: true }).populate(
    'userId',
    'name email'
  );
  if (!order) throw new Error('Order not found');

  const io = getIO();
  const userId = order.userId?._id?.toString() || order.userId?.toString();
  if (io) {
    io.to(`order-${orderId}`).emit('order-status-updated', { orderId, status, order });
    io.to(`restaurant-${restaurantId}`).emit('restaurant-order-updated', { orderId, status, order });
    if (userId) {
      emitOrderStatus(userId, orderId, status, `Your order is now ${status.replace(/_/g, ' ')}`);
    }
  }

  if (status === 'confirmed') {
    for (const item of order.items) {
      if (item.foodId) {
        await Food.findOneAndUpdate(
          { _id: item.foodId, restaurantId, trackInventory: true },
          { $inc: { stock: -item.quantity } }
        );
      }
    }
  }

  return order;
};

const emitNewOrderToRestaurant = async (order) => {
  const io = getIO();
  if (!io || !order?.restaurantId) return;
  const restaurantId = order.restaurantId._id?.toString() || order.restaurantId.toString();
  const userId = order.userId?._id?.toString() || order.userId?.toString();

  io.to(`restaurant-${restaurantId}`).emit('restaurant-new-order', { order, timestamp: new Date().toISOString() });

  if (userId) {
    await emitOrderStatus(userId, order._id, 'pending', 'Your order was placed successfully!');
  }
};

module.exports = { listOrders, getOrder, updateOrderStatus, emitNewOrderToRestaurant };
