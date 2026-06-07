const Restaurant = require('../../models/Restaurant');
const Food = require('../../models/Food');
const redis = require('../../config/redis');
const { logger } = require('../../config/logger');

const getCached = async (key) => {
  try {
    return await redis.getRedisClient().get(key);
  } catch (error) {
    logger.warn(`Redis cache read skipped for ${key}: ${error.message}`);
    return null;
  }
};

const setCached = async (key, value, ttl = 3600) => {
  try {
    await redis.getRedisClient().setex(key, ttl, JSON.stringify(value));
  } catch (error) {
    logger.warn(`Redis cache write skipped for ${key}: ${error.message}`);
  }
};

const listRestaurants = async (page = 1, limit = 10) => {
  const cacheKey = `restaurants:list:p${page}:l${limit}`;
  const cached = await getCached(cacheKey);
  
  if (cached) {
    logger.info(`Cache hit for ${cacheKey}`);
    return JSON.parse(cached);
  }

  const skip = (page - 1) * limit;
  const restaurants = await Restaurant.find({ $or: [{ status: 'active' }, { status: { $exists: false } }] })
    .skip(skip)
    .limit(parseInt(limit))
    .sort({ rating: -1 });

  const total = await Restaurant.countDocuments({ $or: [{ status: 'active' }, { status: { $exists: false } }] });
  const result = { restaurants, total, page, totalPages: Math.ceil(total / limit) };

  await setCached(cacheKey, result);
  return result;
};

const getCategories = async () => {
  const categories = await Food.aggregate([
    { $match: { isAvailable: true } },
    {
      $group: {
        _id: '$category',
        count: { $sum: 1 },
        sampleImage: { $first: '$image' }
      }
    },
    { $project: { _id: 0, category: '$_id', count: 1, sampleImage: 1 } },
    { $sort: { category: 1 } }
  ]);

  // Enhance with specific category images if needed, or ensure they are present
  const categoryImages = {
    'Pizza':    'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=400&q=80',
    'Burgers':  'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=400&q=80',
    'Biryani':  'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=400&q=80',
    'Sushi':    'https://images.unsplash.com/photo-1617196034183-421b4040ed20?auto=format&fit=crop&w=400&q=80',
    'Pasta':    'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?auto=format&fit=crop&w=400&q=80',
    'Main':     'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=400&q=80',
    'Starter':  'https://images.unsplash.com/photo-1601050633647-81a35d37c331?auto=format&fit=crop&w=400&q=80',
    'Desserts': 'https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?auto=format&fit=crop&w=400&q=80',
    'Ice Cream':'https://images.unsplash.com/photo-1501443762994-82bd5dabb892?auto=format&fit=crop&w=400&q=80',
    'Bread':    'https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=400&q=80',
    'Sides':    'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=400&q=80',
    'Bowls':    'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=400&q=80'
  };

  return categories.map(cat => ({
    ...cat,
    sampleImage: categoryImages[cat.category] || cat.sampleImage
  }));
};

const getTopRatedFoods = async (limit = 6) => {
  return await Food.find({
    isAvailable: true,
    image: { $exists: true, $ne: null, $ne: "" },
    restaurantId: { $exists: true, $ne: null }
  })
    .sort({ rating: -1 })
    .limit(limit)
    .populate('restaurantId', 'name rating');
};

const getNearbyRestaurants = async (userLocation, limit = 4) => {
  // Aggregate with geoNear for calculation
  const nearby = await Restaurant.aggregate([
    {
      $geoNear: {
        near: { type: 'Point', coordinates: userLocation },
        distanceField: 'distanceInMeters',
        spherical: true,
        query: { 
            status: 'active',
            'coordinates.coordinates': { $exists: true, $not: { $size: 0 } },
            'coordinates.coordinates.0': { $ne: 0 },
            'coordinates.coordinates.1': { $ne: 0 }
        }
      }
    },
    {
      $addFields: {
        distanceKm: { $divide: ['$distanceInMeters', 1000] },
        // Preparation time range based on menu items
        preparationTimeRange: {
          $concat: [
            "Preparation: ",
            { $toString: '$minPrepTime' },
            "-",
            { $toString: '$maxPrepTime' },
            " mins"
          ]
        }
      }
    },
    { $sort: { distanceKm: 1 } },
    { $limit: limit },
    { $project: { distanceInMeters: 0 } }
  ]);

  // Fetch remaining restaurants if fewer than 4 nearby found, to maintain UI consistency
  let results = [...nearby];
  if (results.length < limit) {
    const idsToExclude = results.map(r => r._id);
    const fallbacks = await Restaurant.find({ 
      status: 'active', 
      _id: { $nin: idsToExclude } 
    }).limit(limit - results.length);
    
    const formattedFallbacks = fallbacks.map(r => ({
      ...r.toObject(),
      distanceKm: null,
      estimatedDeliveryTime: 'Time unavailable'
    }));
    results.push(...formattedFallbacks);
  }

  return results;
};

const getRestaurantDetails = async (id) => {
  const cacheKey = `restaurant:details:${id}`;
  const cached = await getCached(cacheKey);

  if (cached) {
    logger.info(`Cache hit for ${cacheKey}`);
    return JSON.parse(cached);
  }

  const restaurant = await Restaurant.findById(id).populate('menu');
  if (!restaurant) {
    throw Object.assign(new Error('Restaurant not found'), { status: 404 });
  }

  await setCached(cacheKey, restaurant);
  return restaurant;
};

const searchRestaurants = async (query) => {
  // Try exact match first for direct navigation support
  const exactMatch = await Restaurant.findOne({
    name: { $regex: new RegExp('^' + query + '$', 'i') },
    $or: [{ status: 'active' }, { status: { $exists: false } }]
  });

  if (exactMatch) return [exactMatch];

  return Restaurant.find({
    $and: [
      {
        $or: [
          { name: { $regex: query, $options: 'i' } },
          { cuisines: { $in: [new RegExp(query, 'i')] } }
        ]
      },
      { $or: [{ status: 'active' }, { status: { $exists: false } }] }
    ]
  });
};

const searchFoods = async (query, restaurantId) => {
  const filter = {
    $or: [
      { name: { $regex: query, $options: 'i' } },
      { category: { $regex: query, $options: 'i' } },
      { description: { $regex: query, $options: 'i' } }
    ],
    isAvailable: true
  };

  if (restaurantId) filter.restaurantId = restaurantId;

  return Food.find(filter).populate('restaurantId', 'name image rating').limit(25);
};

const globalSearch = async (query) => {
  const [restaurants, foods, categories] = await Promise.all([
    Restaurant.find({
      $and: [
        {
          $or: [
            { name: { $regex: query, $options: 'i' } },
            { cuisines: { $in: [new RegExp(query, 'i')] } }
          ]
        },
        { $or: [{ status: 'active' }, { status: { $exists: false } }] }
      ]
    }).limit(10),
    Food.find({
      $or: [
        { name: { $regex: query, $options: 'i' } },
        { category: { $regex: query, $options: 'i' } }
      ],
      isAvailable: true
    }).populate('restaurantId', 'name').limit(10),
    Food.aggregate([
      { $match: { category: { $regex: query, $options: 'i' }, isAvailable: true } },
      { $group: { _id: '$category', count: { $sum: 1 }, sampleImage: { $first: '$image' } } },
      { $project: { _id: 0, category: '$_id', count: 1, sampleImage: 1 } }
    ])
  ]);

  return { restaurants, foods, categories };
};

const getFoodDiscovery = async () => {
  const [popular, topRated, offers] = await Promise.all([
    Food.find({ isAvailable: true }).sort({ rating: -1 }).limit(10).populate('restaurantId', 'name image rating'),
    Food.find({ isAvailable: true, rating: { $gte: 4.5 } }).sort({ rating: -1 }).limit(10).populate('restaurantId', 'name image rating'),
    Food.find({ isAvailable: true, price: { $lt: 250 } }).limit(10).populate('restaurantId', 'name image rating')
  ]);

  return { popular, topRated, offers };
};

const getFoodDetails = async (id) => {
  const food = await Food.findById(id).populate('restaurantId', 'name image rating address');
  if (!food) {
    throw Object.assign(new Error('Food not found'), { status: 404 });
  }
  return food;
};

module.exports = { listRestaurants, getRestaurantDetails, searchRestaurants, searchFoods, globalSearch, getFoodDiscovery, getFoodDetails, getCategories, getTopRatedFoods, getNearbyRestaurants };
