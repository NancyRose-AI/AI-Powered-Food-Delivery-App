const Order = require('../../models/Order');

const getRevenueAnalytics = async (restaurantId, days = 30) => {
  const since = new Date();
  since.setDate(since.getDate() - days);

  const completedStatuses = ['delivered', 'out_for_delivery', 'ready', 'preparing', 'confirmed'];

  const [summary] = await Order.aggregate([
    {
      $match: {
        restaurantId,
        createdAt: { $gte: since },
        status: { $nin: ['cancelled', 'pending'] }
      }
    },
    {
      $group: {
        _id: null,
        totalRevenue: { $sum: '$total' },
        totalOrders: { $sum: 1 },
        avgOrderValue: { $avg: '$total' },
        totalItems: { $sum: { $size: '$items' } }
      }
    }
  ]);

  const statusBreakdown = await Order.aggregate([
    { $match: { restaurantId, createdAt: { $gte: since } } },
    { $group: { _id: '$status', count: { $sum: 1 } } }
  ]);

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const [todayStats] = await Order.aggregate([
    {
      $match: {
        restaurantId,
        createdAt: { $gte: todayStart },
        status: { $in: completedStatuses }
      }
    },
    { $group: { _id: null, revenue: { $sum: '$total' }, orders: { $sum: 1 } } }
  ]);

  return {
    periodDays: days,
    totalRevenue: summary?.totalRevenue || 0,
    totalOrders: summary?.totalOrders || 0,
    avgOrderValue: Math.round(summary?.avgOrderValue || 0),
    totalItemsSold: summary?.totalItems || 0,
    todayRevenue: todayStats?.revenue || 0,
    todayOrders: todayStats?.orders || 0,
    statusBreakdown: statusBreakdown.reduce((acc, s) => {
      acc[s._id] = s.count;
      return acc;
    }, {})
  };
};

const getSalesChartData = async (restaurantId, days = 7) => {
  const since = new Date();
  since.setDate(since.getDate() - days);
  since.setHours(0, 0, 0, 0);

  const daily = await Order.aggregate([
    {
      $match: {
        restaurantId,
        createdAt: { $gte: since },
        status: { $nin: ['cancelled', 'pending'] }
      }
    },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
        revenue: { $sum: '$total' },
        orders: { $sum: 1 }
      }
    },
    { $sort: { _id: 1 } }
  ]);

  const labels = [];
  const revenue = [];
  const orders = [];

  for (let i = days - 1; i >= 0; i -= 1) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    labels.push(d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric' }));
    const row = daily.find((r) => r._id === key);
    revenue.push(row?.revenue || 0);
    orders.push(row?.orders || 0);
  }

  const topItems = await Order.aggregate([
    {
      $match: {
        restaurantId,
        createdAt: { $gte: since },
        status: { $nin: ['cancelled', 'pending'] }
      }
    },
    { $unwind: '$items' },
    {
      $group: {
        _id: '$items.name',
        quantity: { $sum: '$items.quantity' },
        revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } }
      }
    },
    { $sort: { quantity: -1 } },
    { $limit: 5 }
  ]);

  return { labels, revenue, orders, topItems };
};

module.exports = { getRevenueAnalytics, getSalesChartData };
