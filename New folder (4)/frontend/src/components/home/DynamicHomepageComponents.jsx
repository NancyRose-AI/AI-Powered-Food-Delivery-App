import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, ArrowRight, Star, Clock, Utensils, Store } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { globalSearch } from '../../features/restaurant/restaurantSlice';
import { syncAddToCart } from '../../features/cart/cartSlice';
import SearchBarComponent from '../ui/SearchBar';
import { apiClient } from '../../services/api';
import FoodImg from '../ui/FoodImg';

export const SearchBar = () => {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState({ restaurants: [], foods: [] });
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  useEffect(() => {
    const timer = setTimeout(async () => {
      if (query.trim().length >= 2) {
        setLoading(true);
        try {
          const result = await dispatch(globalSearch(query)).unwrap();
          setSuggestions(result);
          setShowSuggestions(true);
        } catch (error) {
          console.error('Search failed:', error);
        } finally {
          setLoading(false);
        }
      } else {
        setSuggestions({ restaurants: [], foods: [] });
        setShowSuggestions(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query, dispatch]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/search?q=${encodeURIComponent(query)}`);
      setShowSuggestions(false);
    }
  };

  const handleSuggestionClick = (type, item) => {
    if (type === 'restaurant') {
      navigate(`/restaurants/${item._id}`);
    } else {
      navigate(`/food/${item._id}`);
    }
    setShowSuggestions(false);
    setQuery(item.name);
  };

  const hasResults = suggestions.restaurants.length > 0 || suggestions.foods.length > 0;

  return (
    <SearchBarComponent
        query={query}
        setQuery={setQuery}
        onSearch={handleSearch}
        onFocus={() => query.length >= 2 && setShowSuggestions(true)}
    >
      <AnimatePresence>
        {showSuggestions && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute left-0 right-0 mt-2 bg-gray-900 border border-gray-800 rounded-2xl shadow-2xl z-50 overflow-hidden max-h-[400px] overflow-y-auto"
          >
            {!hasResults && !loading ? (
              <div className="p-4 text-center text-gray-400">
                No matching food or restaurant found
              </div>
            ) : (
              <>
                {suggestions.restaurants.length > 0 && (
                  <div className="p-2">
                    <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider px-3 py-2">Restaurants</h3>
                    {suggestions.restaurants.map((res) => (
                      <button
                        key={res._id}
                        onClick={() => handleSuggestionClick('restaurant', res)}
                        className="w-full flex items-center gap-3 px-3 py-2 hover:bg-gray-800 rounded-xl transition text-left"
                      >
                        <div className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center">
                          <Store className="w-5 h-5 text-red-500" />
                        </div>
                        <div>
                          <p className="text-white font-medium">{res.name}</p>
                          <p className="text-xs text-gray-500">{res.cuisines?.join(', ')}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
                {suggestions.foods.length > 0 && (
                  <div className="p-2 border-t border-gray-800">
                    <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider px-3 py-2">Foods</h3>
                    {suggestions.foods.map((food) => (
                      <button
                        key={food._id}
                        onClick={() => handleSuggestionClick('food', food)}
                        className="w-full flex items-center gap-3 px-3 py-2 hover:bg-gray-800 rounded-xl transition text-left"
                      >
                        <FoodImg 
                          src={food.image} 
                          alt={food.name}
                          type="food"
                          className="w-10 h-10 object-cover rounded-lg"
                        />
                        <div>
                          <p className="text-white font-medium">{food.name}</p>
                          <p className="text-xs text-gray-500">{food.restaurantId?.name}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </SearchBarComponent>
  );
};

export const FoodCategories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchCategories = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiClient.get('/user/restaurants/categories');
      if (response.data.success) {
        setCategories(response.data.data);
      } else {
        throw new Error(response.data.message || 'Failed to load categories');
      }
    } catch (err) {
      console.error('Error fetching categories:', err);
      setError(err.message || 'Database connection issue. Failed to load food categories.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  if (loading) {
    return (
      <section className="py-8 px-4">
        <h2 className="text-2xl font-bold mb-6 text-white">Explore by Category</h2>
        <div className="flex gap-6 overflow-x-auto pb-4 scrollbar-hide">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="flex-shrink-0 w-24 flex flex-col items-center gap-2">
              <div className="w-20 h-20 rounded-full bg-gray-800 animate-pulse border-2 border-gray-850" />
              <div className="h-3 w-16 bg-gray-800 animate-pulse rounded" />
              <div className="h-2 w-10 bg-gray-800 animate-pulse rounded" />
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="py-8 px-4 text-center">
        <div className="bg-red-950/20 border border-red-900/40 rounded-2xl p-6 max-w-lg mx-auto shadow-lifted">
          <p className="text-red-400 font-bold mb-4">⚠️ {error}</p>
          <button 
            onClick={fetchCategories}
            className="px-6 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-black tracking-wider uppercase transition"
          >
            Retry Loading Categories
          </button>
        </div>
      </section>
    );
  }

  if (categories.length === 0) return <div className="text-center py-10 text-gray-400">No Categories Available</div>;

  return (
    <section className="py-8 px-4">
      <h2 className="text-2xl font-bold mb-6 text-white">Explore by Category</h2>
      <div className="flex overflow-x-auto gap-4 pb-4 scrollbar-hide">
        {categories.map((cat, index) => (
          <Link to={`/category/${cat.category}`} key={index} className="flex-shrink-0 w-32 text-center">
            <div className="w-24 h-24 rounded-full overflow-hidden mb-2 mx-auto border-2 border-gray-700 hover:border-red-600 transition">
              <img 
                src={cat.sampleImage || `https://ui-avatars.com/api/?name=${encodeURIComponent(cat.category)}&background=1a1a2e&color=f97316&size=100`} 
                alt={cat.category} 
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
                onError={(e) => { 
                  e.target.onerror = null;
                  e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(cat.category)}&background=1a1a2e&color=f97316&size=100`; 
                }}
              />
            </div>
            <p className="font-medium text-gray-300">{cat.category}</p>
            <p className="text-xs text-gray-500">{cat.count} items</p>
          </Link>
        ))}
      </div>
    </section>
  );
};

export const TopRatedItems = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const fetchTopRated = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiClient.get('/user/foods/top-rated?limit=6');
      if (response.data.success) {
        setItems(response.data.data);
      } else {
        throw new Error(response.data.message || 'Failed to load top items');
      }
    } catch (err) {
      console.error('Error fetching top rated:', err);
      setError(err.message || 'Database connection issue. Failed to load top-rated items.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTopRated();
  }, [fetchTopRated]);

  if (loading) {
    return (
      <section className="py-8 px-4">
        <h2 className="text-2xl font-bold mb-6 text-white">Top Rated Items</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-gray-900 border border-gray-800 rounded-xl h-60 animate-pulse flex flex-col justify-between p-4">
              <div className="h-32 w-full bg-gray-800 rounded-lg mb-4" />
              <div className="h-4 w-3/4 bg-gray-800 rounded mb-2" />
              <div className="h-3 w-1/2 bg-gray-800 rounded" />
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="py-8 px-4 text-center">
        <div className="bg-red-950/20 border border-red-900/40 rounded-2xl p-6 max-w-lg mx-auto shadow-lifted">
          <p className="text-red-400 font-bold mb-4">⚠️ {error}</p>
          <button 
            onClick={fetchTopRated}
            className="px-6 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-black tracking-wider uppercase transition"
          >
            Retry Loading Top Items
          </button>
        </div>
      </section>
    );
  }

  if (items.length === 0) return <div className="text-center py-10 text-gray-400">No Top Rated Items Available</div>;

  return (
    <section className="py-8 px-4">
      <h2 className="text-2xl font-bold mb-6 text-white">Top Rated Items</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {items.map(item => (
          <div 
            key={item._id} 
            className="bg-gray-900 rounded-xl shadow-md overflow-hidden hover:shadow-lg hover:shadow-red-900/40 transition-all duration-300 transform hover:-translate-y-1 cursor-pointer group"
            onClick={() => navigate(`/food/${item._id}`)}
          >
            <img 
              src={item.image} 
              alt={item.name} 
              className="w-full h-40 object-cover"
              referrerPolicy="no-referrer"
              onError={(e) => { 
                e.target.onerror = null;
                e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(item.name)}&background=1a1a2e&color=f97316&size=400&bold=true`; 
              }}
            />
            <div className="p-4">
              <h3 className="font-bold text-lg text-white group-hover:text-red-500 transition-colors">{item.name}</h3>
              <p 
                className="text-sm text-gray-400 mb-2 hover:underline" 
                onClick={(e) => { e.stopPropagation(); navigate(`/restaurants/${item.restaurantId._id}`); }}
              >
                Restaurant: {item.restaurantId.name}
              </p>
              <div className="flex justify-between items-center mt-4">
                <span className="flex items-center text-red-500"><Star className="mr-1 w-4 h-4 fill-current" /> {item.rating?.toFixed(1)}</span>
                <span className="font-bold text-white">₹{item.price}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export const NearbyRestaurants = () => {
  const [restaurants, setRestaurants] = useState([]);
  const location = useSelector((state) => state.location);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const fetchNearby = useCallback(async () => {
    if (!location.lat || !location.lng) {
      setLoading(false);
      return;
    }
    console.log("DEBUG: Fetching nearby restaurants for:", location);
    setLoading(true);
    setError(null);
    try {
      const response = await apiClient.get(`/user/restaurants/nearby?lng=${location.lng}&lat=${location.lat}`);
      console.log("DEBUG: API Response:", response.data);
      if (response.data.success) {
        setRestaurants(response.data.data);
        console.log("DEBUG: Restaurants rendered:", response.data.data.length);
      } else {
        throw new Error(response.data.message || 'Failed to load nearby restaurants');
      }
    } catch (err) {
      console.error("DEBUG: Failed to fetch nearby restaurants:", err);
      setError(err.message || 'Database connection issue. Failed to load nearby restaurants.');
    } finally {
      setLoading(false);
      console.log("DEBUG: Loading finished");
    }
  }, [location.lat, location.lng]);

  useEffect(() => {
    fetchNearby();
  }, [fetchNearby]);

  if (!location.lat || !location.lng) {
    return (
      <section className="py-8 px-4 text-center">
        <h2 className="text-2xl font-bold mb-6 text-white">Nearby Restaurants</h2>
        <p className="text-gray-400">Select your location to see nearby restaurants</p>
      </section>
    );
  }

  if (loading) {
    return (
      <section className="py-8 px-4 text-center">
        <h2 className="text-2xl font-bold mb-6 text-white">Nearby Restaurants</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map(n => (
            <div key={n} className="bg-gray-900 border border-gray-800 rounded-xl h-48 animate-pulse flex flex-col justify-between p-4">
              <div className="h-24 w-full bg-gray-800 rounded-lg mb-4" />
              <div className="h-4 w-3/4 bg-gray-800 rounded mb-2" />
              <div className="h-3 w-1/2 bg-gray-800 rounded" />
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="py-8 px-4 text-center">
        <h2 className="text-2xl font-bold mb-6 text-white">Nearby Restaurants</h2>
        <div className="bg-red-950/20 border border-red-900/40 rounded-2xl p-6 max-w-lg mx-auto shadow-lifted">
          <p className="text-red-400 font-bold mb-4">⚠️ {error}</p>
          <button 
            onClick={fetchNearby}
            className="px-6 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-black tracking-wider uppercase transition"
          >
            Retry Loading Restaurants
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="py-8 px-4">
      <h2 className="text-2xl font-bold mb-6 text-white">Nearby Restaurants</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {restaurants.map(res => (
          <div 
            key={res._id} 
            onClick={() => navigate(`/restaurants/${res._id}`)}
            className="bg-gray-900 rounded-xl shadow-md p-4 hover:shadow-lg hover:shadow-red-900/40 transition-all duration-300 transform hover:-translate-y-1 cursor-pointer group"
          >
            <img 
              src={res.image} 
              alt={res.name} 
              className="w-full h-32 object-cover rounded-lg mb-4"
              referrerPolicy="no-referrer"
              onError={(e) => { 
                e.target.onerror = null;
                e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(res.name)}&background=1a1a2e&color=f97316&size=400&bold=true`; 
              }}
            />
            <h3 className="font-bold text-lg mb-1 text-white group-hover:text-red-500 transition-colors">{res.name}</h3>
            <div className="flex justify-between text-sm text-gray-400">
              <span className="flex items-center"><Star className="text-red-500 mr-1 w-4 h-4 fill-current" /> {res.rating?.toFixed(1)}</span>
              <span className="flex items-center"><Clock className="text-gray-500 mr-1 w-4 h-4" /> {res.estimatedDeliveryTime || 'Distance unavailable'}</span>
            </div>
            <div className="mt-2 text-sm text-red-400 font-bold">
                📍 {res.distanceKm ? `${res.distanceKm.toFixed(1)} km` : 'Distance unavailable'}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

// ... (other components)

export const AppFooter = () => (
  <footer className="bg-black text-gray-300 py-12 px-6 border-t border-gray-900">
    <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
      <div>
        <h4 className="font-bold text-red-600 mb-4">FOODFLOW</h4>
        <p className="text-sm text-gray-500">Delicious food, delivered fast.</p>
      </div>
      <div>
        <h4 className="font-bold mb-4 text-white">Company</h4>
        <ul className="text-sm text-gray-400 space-y-2">
          <li><Link to="/about" className="hover:text-red-500">About Us</Link></li>
          <li><Link to="/careers" className="hover:text-red-500">Careers</Link></li>
        </ul>
      </div>
      <div>
        <h4 className="font-bold mb-4 text-white">Legal</h4>
        <ul className="text-sm text-gray-400 space-y-2">
          <li><Link to="/privacy-policy" className="hover:text-red-500">Privacy Policy</Link></li>
          <li><Link to="/terms" className="hover:text-red-500">Terms & Conditions</Link></li>
        </ul>
      </div>
      <div>
        <h4 className="font-bold mb-4 text-white">Help</h4>
        <ul className="text-sm text-gray-400 space-y-2">
          <li><Link to="/contact" className="hover:text-red-500">Contact Us</Link></li>
          <li><Link to="/faq" className="hover:text-red-500">FAQ</Link></li>
          <li><Link to="/help" className="hover:text-red-500">Help Center</Link></li>
        </ul>
      </div>
    </div>
    <div className="text-center text-sm text-gray-600 mt-8 pt-8 border-t border-gray-800">
      &copy; 2026 FoodFlow. All rights reserved.
    </div>
  </footer>
);
