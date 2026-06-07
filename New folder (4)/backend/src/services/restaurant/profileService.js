const Restaurant = require('../../models/Restaurant');
const { emitProfileUpdated } = require('../socket/restaurantEmitter');

const getProfile = async (restaurantId) => Restaurant.findById(restaurantId);

const updateProfile = async (restaurantId, updates) => {
  const allowed = [
    'name',
    'description',
    'cuisines',
    'image',
    'deliveryTime',
    'deliveryFee',
    'minOrder',
    'isOpen',
    'address',
    'phone',
    'email',
    'tags'
  ];
  const data = {};
  allowed.forEach((key) => {
    if (updates[key] !== undefined) data[key] = updates[key];
  });
  const restaurant = await Restaurant.findByIdAndUpdate(restaurantId, data, { new: true, runValidators: true });
  emitProfileUpdated(restaurantId, restaurant);
  return restaurant;
};

module.exports = { getProfile, updateProfile };
