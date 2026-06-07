const orderService = require('../../services/restaurant/orderService');

const listOrders = async (req, res, next) => {
  try {
    const { status, page, limit } = req.query;
    const data = await orderService.listOrders(req.restaurantId, {
      status,
      page: parseInt(page, 10) || 1,
      limit: parseInt(limit, 10) || 20
    });
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

const getOrder = async (req, res, next) => {
  try {
    const data = await orderService.getOrder(req.restaurantId, req.params.orderId);
    if (!data) return res.status(404).json({ success: false, message: 'Order not found' });
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

const updateStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!status) return res.status(400).json({ success: false, message: 'Status required' });
    const data = await orderService.updateOrderStatus(req.restaurantId, req.params.orderId, status);
    res.json({ success: true, data, message: 'Order status updated' });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

module.exports = { listOrders, getOrder, updateStatus };
