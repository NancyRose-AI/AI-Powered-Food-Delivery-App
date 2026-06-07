const profileService = require('../../services/restaurant/profileService');

const getProfile = async (req, res, next) => {
  try {
    const data = await profileService.getProfile(req.restaurantId);
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

const updateProfile = async (req, res, next) => {
  try {
    const data = await profileService.updateProfile(req.restaurantId, req.body);
    res.json({ success: true, data, message: 'Profile updated' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getProfile, updateProfile };
