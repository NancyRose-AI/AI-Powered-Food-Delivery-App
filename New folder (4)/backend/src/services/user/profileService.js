const User = require('../../models/User');

const getProfile = async (userId) => {
  return User.findById(userId).select('-passwordHash -refreshTokens');
};

const updateProfile = async (userId, updateData) => {
  try {
    console.log('profileService.updateProfile: userId:', userId, 'data:', Object.keys(updateData));
    
    // Use $set to ensure only allowed fields are updated
    const allowedUpdates = ['name', 'email', 'phone', 'profileImage', 'preferences', 'notificationPreferences', 'currentAddress', 'subscription'];
    const updateObject = {};
    
    for (const key of allowedUpdates) {
      if (updateData[key] !== undefined) {
        updateObject[key] = updateData[key];
      }
    }

    const updatedUser = await User.findByIdAndUpdate(
      userId, 
      { $set: updateObject }, 
      { new: true, runValidators: true }
    ).select('-passwordHash -refreshTokens');

    if (!updatedUser) {
        throw new Error('User not found');
    }
    
    console.log('profileService.updateProfile: User updated successfully.');
    return updatedUser;
  } catch (error) {
    console.error('Database update error in profileService:', error);
    throw error;
  }
};

const updateCurrentAddress = async (userId, addressData) => {
  return User.findByIdAndUpdate(
    userId,
    { $set: { currentAddress: addressData } },
    { new: true }
  ).select('-passwordHash -refreshTokens');
};

module.exports = { getProfile, updateProfile, updateCurrentAddress };
