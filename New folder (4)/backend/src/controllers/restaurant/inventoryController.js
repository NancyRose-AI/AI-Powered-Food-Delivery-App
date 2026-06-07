const inventoryService = require('../../services/restaurant/inventoryService');

const listInventory = async (req, res, next) => {
  try {
    const [items, summary] = await Promise.all([
      inventoryService.listInventory(req.restaurantId),
      inventoryService.getInventorySummary(req.restaurantId)
    ]);
    res.json({ success: true, data: { items, summary } });
  } catch (error) {
    next(error);
  }
};

const updateStock = async (req, res, next) => {
  try {
    const data = await inventoryService.updateStock(req.restaurantId, req.params.foodId, req.body);
    res.json({ success: true, data });
  } catch (error) {
    res.status(404).json({ success: false, message: error.message });
  }
};

module.exports = { listInventory, updateStock };
