const Restaurant = require('../models/Restaurant');
const permit = require('./roles');

const requireRestaurantRole = permit('restaurant', 'admin');

const attachRestaurant = async (req, res, next) => {
  try {
    const restaurant = await Restaurant.findOne({ ownerId: req.user.id });
    if (!restaurant) {
      return res.status(404).json({ success: false, message: 'No restaurant linked to this account' });
    }
    req.restaurant = restaurant;
    req.restaurantId = restaurant._id;
    next();
  } catch (error) {
    next(error);
  }
};

module.exports = { requireRestaurantRole, attachRestaurant };
