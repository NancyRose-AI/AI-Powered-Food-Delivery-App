import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import { globalSearch } from '../features/restaurant/restaurantSlice';
import Card from '../components/ui/Card';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import Skeleton from '../components/ui/Skeleton';
import { Search, Utensils, Store, Star } from 'lucide-react';
import SearchBarComponent from '../components/ui/SearchBar';
import EmptyState from '../components/ui/EmptyState';
import FoodImg from '../components/ui/FoodImg';

export default function SearchPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const urlQuery = searchParams.get('q') || '';
  
  const [query, setQuery] = useState(urlQuery);
  const [restaurants, setRestaurants] = useState([]);
  const [foods, setFoods] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const performSearch = async (searchQuery) => {
    if (!searchQuery.trim()) return;
    setLoading(true);
    setHasSearched(true);
    try {
      const result = await dispatch(globalSearch(searchQuery)).unwrap();
      
      // Exact Match Handling: If only one restaurant and it matches the name exactly, redirect
      if (result.restaurants?.length === 1 && 
          result.restaurants[0].name.toLowerCase() === searchQuery.trim().toLowerCase()) {
        navigate(`/restaurants/${result.restaurants[0]._id}`);
        return;
      }

      setRestaurants(result.restaurants || []);
      setFoods(result.foods || []);
      setCategories(result.categories || []);
    } catch (error) {
      console.error('Search failed:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (urlQuery) {
      setQuery(urlQuery);
      performSearch(urlQuery);
    }
  }, [urlQuery]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (query.trim()) {
      setSearchParams({ q: query });
    }
  };

  return (
    <div className="min-h-screen bg-black text-white">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-4xl font-black tracking-tight text-white mb-2">Search</h1>
          <p className="text-gray-400">Discover the best food and restaurants around you.</p>
        </div>

        <div className="mb-12">
            <SearchBarComponent
                query={query}
                setQuery={setQuery}
                onSearch={handleSearch}
                className="max-w-2xl"
            />
        </div>

        {loading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div key={idx} className="bg-gray-900 rounded-2xl p-6 animate-pulse">
                <div className="h-6 bg-gray-800 rounded w-3/4 mb-4"></div>
                <div className="h-4 bg-gray-800 rounded w-1/2"></div>
              </div>
            ))}
          </div>
        ) : (
          <>
            {hasSearched && restaurants.length === 0 && foods.length === 0 && categories.length === 0 ? (
              <EmptyState 
                title="No matching food or restaurant found"
                message="Try searching with different keywords."
              />
            ) : (
              <div className="space-y-12">
                {categories.length > 0 && (
                  <section>
                    <div className="flex items-center gap-2 mb-6">
                      <Utensils className="w-6 h-6 text-red-500" />
                      <h2 className="text-2xl font-bold">Categories</h2>
                    </div>
                    <div className="flex overflow-x-auto gap-4 pb-4 no-scrollbar">
                      {categories.map((cat, index) => (
                        <Link to={`/category/${cat.category}`} key={index} className="flex-shrink-0 w-32 text-center">
                          <div className="w-24 h-24 rounded-full overflow-hidden mb-2 mx-auto border-2 border-gray-700 hover:border-red-600 transition">
                            <FoodImg src={cat.sampleImage} alt={cat.category} type="food" className="w-full h-full object-cover" />
                          </div>
                          <p className="font-medium text-gray-300">{cat.category}</p>
                        </Link>
                      ))}
                    </div>
                  </section>
                )}

                {restaurants.length > 0 && (
                  <section>
                    <div className="flex items-center gap-2 mb-6">
                      <Store className="w-6 h-6 text-red-500" />
                      <h2 className="text-2xl font-bold">Restaurants</h2>
                    </div>
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                      {restaurants.map((r) => (
                        <Link key={r._id} to={`/restaurants/${r._id}`} className="group">
                          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 transition group-hover:border-red-600/50 group-hover:shadow-lg group-hover:shadow-red-900/10">
                            <h3 className="text-xl font-bold text-white mb-2">{r.name}</h3>
                            <p className="text-gray-400 text-sm line-clamp-1">{r.cuisines?.join(', ')}</p>
                            <div className="mt-4 flex items-center justify-between">
                              <span className="flex items-center text-yellow-500 text-sm font-bold">
                                <Star className="w-4 h-4 fill-current mr-1" /> {r.rating?.toFixed(1)}
                              </span>
                              <span className="text-gray-500 text-xs">
                                {r.minPrepTime || r.maxPrepTime ? `Preparation: ${r.minPrepTime || 0}-${r.maxPrepTime || 0} mins` : `${r.deliveryTime} mins`}
                              </span>
                            </div>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </section>
                )}

                {foods.length > 0 && (
                  <section>
                    <div className="flex items-center gap-2 mb-6">
                      <Utensils className="w-6 h-6 text-red-500" />
                      <h2 className="text-2xl font-bold">Dishes</h2>
                    </div>
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                      {foods.map((f) => (
                        <div key={f._id} className="bg-gray-900 border border-gray-800 rounded-2xl p-6 group">
                          <h3 className="text-xl font-bold text-white mb-2">{f.name}</h3>
                          <p className="text-red-500 font-bold text-lg mb-4">₹{f.price}</p>
                          {f.restaurantId && (
                            <Link
                              to={`/restaurants/${f.restaurantId._id || f.restaurantId}`}
                              className="inline-flex items-center gap-2 text-sm font-bold text-gray-400 hover:text-white transition"
                            >
                              <Store className="w-4 h-4" />
                              {f.restaurantId.name || 'View Restaurant'}
                            </Link>
                          )}
                        </div>
                      ))}
                    </div>
                  </section>
                )}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
