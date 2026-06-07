const restaurantService = require('../../services/user/restaurantService');

const listRestaurants = async (req, res, next) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const data = await restaurantService.listRestaurants(parseInt(page), parseInt(limit));
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

const getCategories = async (req, res, next) => {
  try {
    const data = await restaurantService.getCategories();
    res.json({ success: true, data });
  } catch (error) {
    console.error(error);
    next(error);
  }
};

const getTopRatedFoods = async (req, res, next) => {
  try {
    const { limit = 10 } = req.query;
    const data = await restaurantService.getTopRatedFoods(parseInt(limit));
    res.json({ success: true, data });
  } catch (error) {
    console.error(error);
    next(error);
  }
};

const getNearbyRestaurants = async (req, res, next) => {
  try {
    console.log("Nearby API Started");
    console.log("User Location:", req.query);
    const { lng, lat, limit = 10 } = req.query;
    if (!lng || !lat) return res.status(400).json({ success: false, message: 'Location (lng, lat) required' });
    const data = await restaurantService.getNearbyRestaurants([parseFloat(lng), parseFloat(lat)], parseInt(limit));
    console.log("Restaurants Found:", data ? data.length : 0);
    console.log("Sending Response");
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

const searchRestaurants = async (req, res, next) => {
  try {
    const { q } = req.query;
    if (!q) return res.status(400).json({ success: false, message: 'Search query required' });
    const restaurants = await restaurantService.searchRestaurants(q);
    res.json({ success: true, data: restaurants });
  } catch (error) {
    next(error);
  }
};

const getRestaurantDetails = async (req, res, next) => {
  try {
    const { restaurantId } = req.params;
    const data = await restaurantService.getRestaurantDetails(restaurantId);
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

const getFoodDiscovery = async (req, res, next) => {
  try {
    const data = await restaurantService.getFoodDiscovery();
    res.json({ success: true, data });
  } catch (error) {
    console.error(error);
    next(error);
  }
};

const searchFoods = async (req, res, next) => {
  try {
    const { q, restaurantId } = req.query;
    if (!q) return res.status(400).json({ success: false, message: 'Search query required' });
    const foods = await restaurantService.searchFoods(q, restaurantId);
    res.json({ success: true, data: foods });
  } catch (error) {
    console.error(error);
    next(error);
  }
};

const globalSearch = async (req, res, next) => {
  try {
    const { q } = req.query;
    if (!q) return res.status(400).json({ success: false, message: 'Search query required' });
    const data = await restaurantService.globalSearch(q);
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

const getFoodDetails = async (req, res, next) => {
  try {
    const { foodId } = req.params;
    const data = await restaurantService.getFoodDetails(foodId);
    res.json({ success: true, data });
  } catch (error) {
    console.error(error);
    next(error);
  }
};

const recommendationService = require('../../services/user/recommendationService');

const getAIRecommendations = async (req, res, next) => {
  try {
    const data = await recommendationService.getAIRecommendations(req.user.id);
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

module.exports = { 
  listRestaurants, 
  searchRestaurants, 
  getRestaurantDetails, 
  getFoodDiscovery, 
  searchFoods, 
  globalSearch, 
  getFoodDetails, 
  getAIRecommendations, 
  getCategories, 
  getTopRatedFoods, 
  getNearbyRestaurants 
};
