const menuService = require('../../services/restaurant/menuService');

const listMenu = async (req, res, next) => {
  try {
    const data = await menuService.listMenu(req.restaurantId);
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

const createItem = async (req, res, next) => {
  try {
    if (!req.body.name || req.body.price == null) {
      return res.status(400).json({ success: false, message: 'Name and price are required' });
    }
    const data = await menuService.createMenuItem(req.restaurantId, req.body);
    res.status(201).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

const updateItem = async (req, res, next) => {
  try {
    const data = await menuService.updateMenuItem(req.restaurantId, req.params.foodId, req.body);
    res.json({ success: true, data });
  } catch (error) {
    res.status(404).json({ success: false, message: error.message });
  }
};

const deleteItem = async (req, res, next) => {
  try {
    await menuService.deleteMenuItem(req.restaurantId, req.params.foodId);
    res.json({ success: true, message: 'Item deleted' });
  } catch (error) {
    res.status(404).json({ success: false, message: error.message });
  }
};

module.exports = { listMenu, createItem, updateItem, deleteItem };
