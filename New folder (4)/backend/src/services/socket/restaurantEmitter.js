const { getIO } = require('../../socket/io');

const emitRestaurant = (restaurantId, event, payload) => {
  const io = getIO();
  if (!io || !restaurantId) return;
  const rid = restaurantId.toString?.() || restaurantId;
  io.to(`restaurant-${rid}`).emit(event, { restaurantId: rid, ...payload, timestamp: new Date().toISOString() });
  io.to(`restaurant-public-${rid}`).emit(event, { restaurantId: rid, ...payload, timestamp: new Date().toISOString() });
};

const emitMenuUpdated = (restaurantId, food, action = 'updated') => {
  emitRestaurant(restaurantId, 'restaurant-menu-updated', { action, food });
};

const emitInventoryUpdated = (restaurantId, item, summary) => {
  emitRestaurant(restaurantId, 'restaurant-inventory-updated', { item, summary });
};

const emitProfileUpdated = (restaurantId, restaurant) => {
  emitRestaurant(restaurantId, 'restaurant-profile-updated', { restaurant });
};

module.exports = { emitRestaurant, emitMenuUpdated, emitInventoryUpdated, emitProfileUpdated };
