const Notification = require('../../models/Notification');
const { getIO } = require('../../socket/io');

const emitToUser = async (userId, payload) => {
  const io = getIO();
  const uid = userId?.toString?.() || userId;
  if (!uid) return null;

  let doc = null;
  try {
    doc = await Notification.create({
      userId: uid,
      type: payload.type || 'system',
      title: payload.title || 'Notification',
      message: payload.message,
      data: payload.data || {}
    });
  } catch (err) {
    console.error('Notification persist error:', err.message);
  }

  const event = {
    id: doc?._id?.toString() || `tmp-${Date.now()}`,
    type: payload.type || 'system',
    title: payload.title || 'Notification',
    message: payload.message,
    data: payload.data || {},
    timestamp: new Date().toISOString(),
    read: false
  };

  if (io) {
    io.to(`user-${uid}`).emit('notification', event);
  }

  return event;
};

const STATUS_TITLES = {
  pending:          '⏳ Order Placed',
  confirmed:        '✅ Order Confirmed',
  preparing:        '👨‍🍳 Chef is Cooking',
  ready:            '📦 Ready for Pickup',
  out_for_delivery: '🚴 Out for Delivery!',
  arrived:          '🎉 Rider Arrived!',
  delivered:        '🎉 Order Delivered!',
  cancelled:        '❌ Order Cancelled',
};

const emitOrderStatus = (userId, orderId, status, message) =>
  emitToUser(userId, {
    type: 'order_status',
    title: STATUS_TITLES[status] || 'Order Update',
    message: message || STATUS_TITLES[status] || `Order status: ${status.replace(/_/g, ' ')}`,
    data: { orderId: orderId?.toString?.() || orderId, status }
  });

module.exports = { emitToUser, emitOrderStatus };
