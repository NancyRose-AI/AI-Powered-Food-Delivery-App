const Food = require('../../models/Food');
const { emitMenuUpdated } = require('../socket/restaurantEmitter');

const listMenu = async (restaurantId) => Food.find({ restaurantId }).sort({ category: 1, name: 1 });

const createMenuItem = async (restaurantId, data) => {
  const item = await Food.create({
    restaurantId,
    name: data.name,
    description: data.description,
    price: data.price,
    image: data.image,
    category: data.category,
    isVegetarian: data.isVegetarian,
    spiceLevel: data.spiceLevel,
    preparationTime: data.preparationTime,
    tags: data.tags || [],
    stock: data.stock ?? 100,
    lowStockThreshold: data.lowStockThreshold ?? 10,
    trackInventory: data.trackInventory !== false,
    isAvailable: data.isAvailable !== false
  });
  emitMenuUpdated(restaurantId, item, 'created');
  return item;
};

const updateMenuItem = async (restaurantId, foodId, data) => {
  const item = await Food.findOne({ _id: foodId, restaurantId });
  if (!item) throw new Error('Menu item not found');
  Object.assign(item, data);
  await item.save();
  emitMenuUpdated(restaurantId, item, 'updated');
  return item;
};

const deleteMenuItem = async (restaurantId, foodId) => {
  const item = await Food.findOne({ _id: foodId, restaurantId });
  if (!item) throw new Error('Menu item not found');
  await Food.deleteOne({ _id: foodId, restaurantId });
  emitMenuUpdated(restaurantId, { _id: foodId, name: item.name }, 'deleted');
};

module.exports = { listMenu, createMenuItem, updateMenuItem, deleteMenuItem };
