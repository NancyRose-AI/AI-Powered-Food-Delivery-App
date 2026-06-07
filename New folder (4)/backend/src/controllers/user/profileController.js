const profileService = require('../../services/user/profileService');

const getProfile = async (req, res, next) => {
  try {
    const profile = await profileService.getProfile(req.user.id);
    res.json({ success: true, data: profile });
  } catch (error) {
    next(error);
  }
};

const updateProfile = async (req, res, next) => {
  try {
    console.log('UpdateProfile: req.user.id:', req.user.id);
    console.log('UpdateProfile: req.body:', req.body);
    const profile = await profileService.updateProfile(req.user.id, req.body);
    res.json({ success: true, data: profile, message: 'Profile updated' });
  } catch (error) {
    console.error('UpdateProfile: Error occurred:', error);
    res.status(500).json({ success: false, message: 'Failed Update', error: error.message });
  }
};

const updateCurrentAddress = async (req, res, next) => {
  try {
    const data = await profileService.updateCurrentAddress(req.user.id, req.body);
    res.json({ success: true, data: data.currentAddress });
  } catch (error) {
    next(error);
  }
};

const getUserPreferences = async (req, res, next) => {
  try {
    const user = await profileService.getProfile(req.user.id);
    res.json({ success: true, data: user.notificationPreferences });
  } catch (error) {
    next(error);
  }
};

const updateUserPreferences = async (req, res, next) => {
  try {
    const user = await profileService.getProfile(req.user.id);
    const existingPreferences = user.notificationPreferences || {};
    const updatedNotificationPreferences = { ...existingPreferences, ...req.body };
    const updatedUser = await profileService.updateProfile(req.user.id, { notificationPreferences: updatedNotificationPreferences });
    res.json({ success: true, data: updatedUser });
  } catch (error) {
    console.error('Update preferences error:', error);
    next(error);
  }
};

module.exports = { getProfile, updateProfile, updateCurrentAddress, getUserPreferences, updateUserPreferences };
