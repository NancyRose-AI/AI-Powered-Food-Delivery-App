const Restaurant = require('../../models/Restaurant');
const Food = require('../../models/Food');
const User = require('../../models/User');

const getTrendingNearYou = async (userId, maxDistanceKm = 5) => {
  console.log(`[Trending] Fetching for User: ${userId}`);
  
  const user = await User.findById(userId);
  if (!user) {
    console.error(`[Trending] Error: User not found (${userId})`);
    throw new Error('User not found');
  }

  const { currentAddress } = user;
  if (!currentAddress || typeof currentAddress.latitude !== 'number' || typeof currentAddress.longitude !== 'number') {
    console.error(`[Trending] Error: Location missing for User ${userId}. Address:`, currentAddress);
    throw new Error('Please set your location first.');
  }

  const { latitude, longitude } = currentAddress;
  console.log(`[Trending] User ID: ${userId}, Location: [${longitude}, ${latitude}]`);

  try {
    // Use MongoDB geospatial query
    const restaurants = await Restaurant.aggregate([
      {
        $geoNear: {
          near: { type: 'Point', coordinates: [longitude, latitude] },
          distanceField: 'dist.calculated',
          maxDistance: maxDistanceKm * 1000,
          spherical: true
        }
      },
      { $sort: { 'dist.calculated': 1, rating: -1 } }
    ]);
    
    console.log(`[Trending] Found ${restaurants.length} restaurants near [${longitude}, ${latitude}]`);

    if (!restaurants.length) return { restaurants: [], foods: [], message: "No nearby restaurants found." };

    const restaurantIds = restaurants.map(r => r._id);
    const foods = await Food.find({ restaurantId: { $in: restaurantIds } })
      .sort({ rating: -1 })
      .limit(10)
      .populate('restaurantId', 'name');

    return {
      restaurants: restaurants.map(r => ({
        ...r,
        distance: (r.dist.calculated / 1000).toFixed(1)
      })),
      foods
    };
  } catch (error) {
    console.error(`[Trending] MongoDB Aggregation Error for User ${userId}:`, error);
    throw error;
  }
};

module.exports = { getTrendingNearYou };
