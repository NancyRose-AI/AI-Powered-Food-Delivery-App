const User = require('../models/User');

const checkSubscriptionExpiry = async (req, res, next) => {
  if (!req.user || !req.user.id) return next();

  try {
    const user = await User.findById(req.user.id);
    if (!user || !user.subscription || user.subscription.plan === 'normal') {
      return next();
    }

    if (user.subscription.endDate && new Date() > new Date(user.subscription.endDate)) {
      user.subscription.status = 'expired';
      user.subscription.plan = 'normal';
      // Keep other fields for history? Or reset them? 
      // Requirement says "revert to Normal".
      await user.save();
    }
    
    // Attach full subscription info to req.user for convenience if needed
    req.user.subscription = user.subscription;
    
    next();
  } catch (error) {
    console.error('Subscription check error:', error);
    next();
  }
};

module.exports = checkSubscriptionExpiry;
