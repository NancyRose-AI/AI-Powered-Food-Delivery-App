const Food = require('../../models/Food');
const { emitInventoryUpdated } = require('../socket/restaurantEmitter');

const listInventory = async (restaurantId) => {
  const items = await Food.find({ restaurantId, trackInventory: true }).sort({ stock: 1 });
  return items.map((item) => ({
    ...item.toObject(),
    isLowStock: item.stock <= item.lowStockThreshold,
    status: item.stock === 0 ? 'out_of_stock' : item.stock <= item.lowStockThreshold ? 'low_stock' : 'in_stock'
  }));
};

const updateStock = async (restaurantId, foodId, { stock, lowStockThreshold, trackInventory, isAvailable }) => {
  const updates = {};
  if (stock !== undefined) updates.stock = Math.max(0, stock);
  if (lowStockThreshold !== undefined) updates.lowStockThreshold = lowStockThreshold;
  if (trackInventory !== undefined) updates.trackInventory = trackInventory;
  if (isAvailable !== undefined) updates.isAvailable = isAvailable;

  const item = await Food.findOneAndUpdate({ _id: foodId, restaurantId }, updates, { new: true });
  if (!item) throw new Error('Item not found');
  const result = {
    ...item.toObject(),
    isLowStock: item.stock <= item.lowStockThreshold,
    status: item.stock === 0 ? 'out_of_stock' : item.stock <= item.lowStockThreshold ? 'low_stock' : 'in_stock'
  };
  const summary = await getInventorySummary(restaurantId);
  emitInventoryUpdated(restaurantId, result, summary);
  return result;
};

const getInventorySummary = async (restaurantId) => {
  const items = await Food.find({ restaurantId, trackInventory: true });
  return {
    total: items.length,
    inStock: items.filter((i) => i.stock > i.lowStockThreshold).length,
    lowStock: items.filter((i) => i.stock > 0 && i.stock <= i.lowStockThreshold).length,
    outOfStock: items.filter((i) => i.stock === 0).length
  };
};

module.exports = { listInventory, updateStock, getInventorySummary };
