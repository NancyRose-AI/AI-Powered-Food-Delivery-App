const Order = require('../../models/Order');
const User = require('../../models/User');
const Restaurant = require('../../models/Restaurant');
const recommendationClient = require('../user/recommendationClient');

const getPlatformOverview = async () => {
  const [orderStats] = await Order.aggregate([
    {
      $match: { status: { $nin: ['cancelled', 'pending'] } }
    },
    {
      $group: {
        _id: null,
        totalRevenue: { $sum: '$total' },
        totalOrders: { $sum: 1 }
      }
    }
  ]);

  const totalUsers = await User.countDocuments({ roles: 'user' });
  const totalRestaurants = await Restaurant.countDocuments();
  const activeDrivers = await User.countDocuments({ roles: 'delivery', status: 'active' });
  const activeOrders = await Order.countDocuments({ 
    status: { $in: ['confirmed', 'preparing', 'ready', 'out_for_delivery'] } 
  });

  const [deliveryStats] = await Order.aggregate([
    { $match: { status: 'delivered' } },
    {
      $group: {
        _id: null,
        avgDeliveryTime: {
          $avg: {
            $divide: [
              { $subtract: ['$updatedAt', '$createdAt'] },
              60000 // Convert ms to minutes
            ]
          }
        }
      }
    }
  ]);

  return {
    totalRevenue: orderStats?.totalRevenue || 0,
    totalOrders: orderStats?.totalOrders || 0,
    totalUsers,
    totalRestaurants,
    activeDrivers,
    activeOrders,
    avgDeliveryTime: Math.round(deliveryStats?.avgDeliveryTime || 0)
  };
};

const getActiveDeliveries = async () => {
  const activeOrders = await Order.find({
    status: { $in: ['out_for_delivery', 'ready', 'preparing'] }
  })
  .populate('restaurantId', 'name')
  .populate('userId', 'name')
  .populate('deliveryPartnerId', 'name')
  .sort({ updatedAt: -1 })
  .limit(10);

  return activeOrders;
};

const getDeliveryPerformance = async (days = 7) => {
  const since = new Date();
  since.setDate(since.getDate() - days);

  const stats = await Order.aggregate([
    {
      $match: {
        status: 'delivered',
        createdAt: { $gte: since }
      }
    },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
        avgTime: {
          $avg: {
            $divide: [{ $subtract: ['$updatedAt', '$createdAt'] }, 60000]
          }
        },
        count: { $sum: 1 }
      }
    },
    { $sort: { _id: 1 } }
  ]);

  return stats;
};

const getRevenueAnalytics = async (days = 30) => {
  const since = new Date();
  since.setDate(since.getDate() - days);
  since.setHours(0, 0, 0, 0);

  const dailyRevenue = await Order.aggregate([
    {
      $match: {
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
    const row = dailyRevenue.find((r) => r._id === key);
    revenue.push(row?.revenue || 0);
    orders.push(row?.orders || 0);
  }

  return { labels, revenue, orders };
};

const getOrderStats = async () => {
  const statusBreakdown = await Order.aggregate([
    { $group: { _id: '$status', count: { $sum: 1 } } }
  ]);

  const paymentMethodBreakdown = await Order.aggregate([
    { $group: { _id: '$paymentMethod', count: { $sum: 1 } } }
  ]);

  return {
    statusBreakdown: statusBreakdown.reduce((acc, curr) => {
      acc[curr._id] = curr.count;
      return acc;
    }, {}),
    paymentMethodBreakdown: paymentMethodBreakdown.reduce((acc, curr) => {
      acc[curr._id] = curr.count;
      return acc;
    }, {})
  };
};

const getUserAnalytics = async (days = 30) => {
  const since = new Date();
  since.setDate(since.getDate() - days);

  const userGrowth = await User.aggregate([
    {
      $match: {
        createdAt: { $gte: since },
        roles: 'user'
      }
    },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
        count: { $sum: 1 }
      }
    },
    { $sort: { _id: 1 } }
  ]);

  return userGrowth;
};

const getRestaurantPerformance = async (limit = 5) => {
  const performance = await Order.aggregate([
    {
      $match: { status: 'delivered' }
    },
    {
      $group: {
        _id: '$restaurantId',
        revenue: { $sum: '$total' },
        orderCount: { $sum: 1 },
        avgRating: { $avg: '$rating' }
      }
    },
    { $sort: { revenue: -1 } },
    { $limit: limit },
    {
      $lookup: {
        from: 'restaurants',
        localField: '_id',
        foreignField: '_id',
        as: 'restaurant'
      }
    },
    { $unwind: '$restaurant' },
    {
      $project: {
        name: '$restaurant.name',
        revenue: 1,
        orderCount: 1,
        avgRating: 1
      }
    }
  ]);

  return performance;
};

const getAIInsights = async () => {
  return await recommendationClient.getPlatformInsights();
};

module.exports = {
  getPlatformOverview,
  getRevenueAnalytics,
  getOrderStats,
  getUserAnalytics,
  getRestaurantPerformance,
  getAIInsights,
  getActiveDeliveries,
  getDeliveryPerformance
};
