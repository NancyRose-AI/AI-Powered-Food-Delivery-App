const Order = require('../../models/Order');
const Restaurant = require('../../models/Restaurant');
const Food = require('../../models/Food');
const User = require('../../models/User');
const recommendationClient = require('./recommendationClient');

const checkUserHistory = async (userId) => {
  const [orderCount, searchCount] = await Promise.all([
    Order.countDocuments({ userId }),
    User.findById(userId).then(user => user?.recentSearches?.length || 0)
  ]);
  return orderCount > 0 || searchCount > 0;
};

const mapAiFoodToDoc = async (items) => {
  if (!items?.length) return [];
  const ids = items.map((i) => i.food_id).filter(Boolean);
  const foods = await Food.find({ _id: { $in: ids } }).populate('restaurantId', 'name image');
  const byId = Object.fromEntries(foods.map((f) => [f._id.toString(), f]));
  return items
    .map((item) => {
      const doc = byId[item.food_id];
      if (!doc) return null;
      return {
        ...doc.toObject(),
        aiScore: item.score,
        aiReason: item.reason || 'Based on your previous orders'
      };
    })
    .filter(Boolean);
};

const getAIRecommendations = async (userId) => {
  const hasHistory = await checkUserHistory(userId);
  if (!hasHistory) {
      return {
          hasHistory: false,
          message: "No recommendation data available yet. Start searching restaurants and placing orders to unlock personalized AI recommendations."
      };
  }

  const ai = await recommendationClient.getPersonalized(userId, 10);
  if (ai?.recommendations?.length) {
    const [behavior, trending] = await Promise.all([
      recommendationClient.getUserBehavior(userId),
      recommendationClient.getTrending(6)
    ]);
    const foods = await mapAiFoodToDoc(ai.recommendations);
    
    let recommendedRestaurants = [];
    if (foods.length) {
      const restaurantIds = [...new Set(foods.map((f) => f.restaurantId?._id || f.restaurantId))];
      recommendedRestaurants = await Restaurant.find({
        _id: { $in: restaurantIds },
        isOpen: true
      }).limit(6);
    }
    if (!recommendedRestaurants.length) {
      recommendedRestaurants = await Restaurant.find({ isOpen: true }).sort({ rating: -1 }).limit(6);
    }
    
    return {
      hasHistory: true,
      reason: ai.strategy === 'search' ? 'Based on your recent searches' : 'Based on your previous orders',
      restaurants: recommendedRestaurants,
      foods,
      personalizedFor: userId
    };
  }
  return getFallbackRecommendations(userId);
};

// ... (getInsights and getFallbackRecommendations remain, just update getFallbackRecommendations to return hasHistory: true)
const getFallbackRecommendations = async (userId) => {
  const [orders, user] = await Promise.all([
    Order.find({ userId }).sort({ createdAt: -1 }).limit(20).populate('restaurantId'),
    User.findById(userId)
  ]);
  
  const insights = getInsights(orders);

  // Reorder Suggestions
  const orderedFoodIds = orders.flatMap((o) => o.items.map((i) => i.foodId));
  const uniqueOrderedFoodIds = [...new Set(orderedFoodIds.map(id => id.toString()))].slice(0, 3);
  const reorderSuggestions = await Food.find({ _id: { $in: uniqueOrderedFoodIds } }).populate('restaurantId', 'name image');

  const cuisineScores = {};
  const restaurantIds = new Set();
  orders.forEach((order) => {
    restaurantIds.add(order.restaurantId?._id?.toString());
    order.restaurantId?.cuisines?.forEach((c) => {
      cuisineScores[c] = (cuisineScores[c] || 0) + 2;
    });
  });

  const topCuisines = Object.entries(cuisineScores)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([cuisine]) => cuisine);

  let recommendedRestaurants = await Restaurant.find({ isOpen: true, cuisines: { $in: topCuisines } }).limit(6);
  let recommendedFoods = await Food.find({ rating: { $gte: 4 } }).sort({ rating: -1 }).limit(8).populate('restaurantId', 'name image');

  return {
    hasHistory: true,
    reason: 'Based on your previous orders',
    restaurants: recommendedRestaurants,
    foods: recommendedFoods.map(f => ({ ...f.toObject(), aiReason: 'Based on your previous orders' })),
    personalizedFor: userId
  };
};
module.exports = { getAIRecommendations, getFallbackRecommendations };
