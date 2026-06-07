const User = require('../../models/User');
const Subscription = require('../../models/Subscription');

const getSubscribedUsers = async (req, res, next) => {
  try {
    const { plan, status, page = 1, limit = 10 } = req.query;
    const query = { 'subscription.plan': { $ne: 'normal' } };

    if (plan) query['subscription.plan'] = plan.toLowerCase();
    if (status) query['subscription.status'] = status;

    const users = await User.find(query)
      .select('name email phone subscription createdAt')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ 'subscription.startDate': -1 });

    const count = await User.countDocuments(query);

    res.json({
      success: true,
      data: {
        users,
        totalPages: Math.ceil(count / limit),
        currentPage: page,
        totalUsers: count
      }
    });
  } catch (error) {
    next(error);
  }
};

const getRevenueSummary = async (req, res, next) => {
  try {
    const summary = await Subscription.aggregate([
      { $match: { status: 'active' } },
      {
        $group: {
          _id: '$planId',
          totalRevenue: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      },
      {
        $lookup: {
          from: 'subscriptionplans',
          localField: '_id',
          foreignField: '_id',
          as: 'plan'
        }
      },
      { $unwind: '$plan' },
      {
        $project: {
          planName: '$plan.name',
          totalRevenue: 1,
          count: 1
        }
      }
    ]);

    const total = summary.reduce((acc, curr) => acc + curr.totalRevenue, 0);

    res.json({
      success: true,
      data: {
        summary,
        totalRevenue: total
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getSubscribedUsers,
  getRevenueSummary
};
