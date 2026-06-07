import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, MapPin } from 'lucide-react';
import TopBar from '../components/ui/TopBar';
import RestaurantCard from '../components/cards/RestaurantCard';
import Skeleton from '../components/ui/Skeleton';
import Chip from '../components/ui/Chip';
import Button from '../components/ui/Button';
import { listRestaurants } from '../features/restaurant/restaurantSlice';

export default function RestaurantListScreen() {
  const dispatch = useDispatch();
  const { restaurants = [], loading, error } = useSelector((state) => state.restaurant);
  const { address } = useSelector((state) => state.location);
  const [q, setQ] = useState('');
  const [activeFilter, setActiveFilter] = useState('All');

  useEffect(() => {
    dispatch(listRestaurants({ page: 1, limit: 50 })); // Increase limit to have more data for filtering
  }, [dispatch]);

  const filtered = useMemo(() => {
    let result = restaurants || [];
    
    // Initial Filter by Location if set
    if (address) {
      const city = address.split(',')[0].trim().toLowerCase();
      const locationFiltered = result.filter(r => 
        (r.address || '').toLowerCase().includes(city) ||
        (r.name || '').toLowerCase().includes(city)
      );
      // If location filter results in data, use it. Otherwise, we'll show all as fallback later in the UI
      if (locationFiltered.length > 0) {
        result = locationFiltered;
      }
    }

    if (q.trim()) {
      result = result.filter((r) => 
        (r.name + ' ' + (r.cuisines?.join(' ') || '') + ' ' + (r.tags?.join(' ') || '')).toLowerCase().includes(q.toLowerCase())
      );
    }
    if (activeFilter !== 'All') {
      if (activeFilter === 'Top Rated') {
        result = result.filter((r) => r.rating >= 4.5);
      } else if (activeFilter === 'Veg') {
        result = result.filter((r) => r.tags?.includes('veg') || r.cuisines?.includes('Vegetarian'));
      } else if (activeFilter === 'Non-Veg') {
        result = result.filter((r) => r.tags?.includes('non-veg') || !r.tags?.includes('veg'));
      } else {
        result = result.filter((r) => 
          r.cuisines?.some(c => c.toLowerCase().includes(activeFilter.toLowerCase())) ||
          r.tags?.some(t => t.toLowerCase().includes(activeFilter.toLowerCase()))
        );
      }
    }
    return result;
  }, [restaurants, q, activeFilter, address]);

  // Determine if we are showing all restaurants as a fallback
  const isFallback = address && restaurants.length > 0 && filtered.length === 0;
  const displayList = isFallback ? restaurants : filtered;

  return (
    <div className="min-h-screen bg-surface">
      <TopBar
        title="RESTAURANTS"
        backTo="/home"
      />

      <div className="mx-auto max-w-7xl px-6 py-24 sm:px-8">
        {/* Search & Filter Header */}
        <div className="mb-12">
          <div className="relative mb-8">
            <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-brand-500" size={24} />
            <input
              type="text"
              placeholder="Search Restaurant"
              className="w-full rounded-3xl bg-white/5 border border-white/5 px-16 py-6 text-lg font-bold text-white shadow-premium backdrop-blur-3xl focus:border-brand-600/50 focus:bg-white/10 focus:outline-none focus:ring-4 focus:ring-brand-600/10"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>

          <div className="flex gap-3 overflow-x-auto pb-4 no-scrollbar">
            {['All', 'Biryani', 'Pizza', 'Bakery', 'Veg', 'Non-Veg', 'Top Rated'].map((f) => (
              <Chip 
                key={f} 
                active={activeFilter === f} 
                onClick={() => setActiveFilter(f)}
                className="px-8 py-3 text-xs font-black tracking-widest uppercase italic"
              >
                {f}
              </Chip>
            ))}
          </div>
        </div>

        {/* Results Info */}
        <div className="mb-8 flex items-end justify-between border-b border-white/5 pb-4">
          <div>
            <h2 className="text-2xl font-black text-white italic uppercase tracking-tighter">
              {displayList.length} RESTAURANTS FOUND
            </h2>
            <div className="mt-1 flex items-center gap-2 text-[10px] font-black text-muted uppercase tracking-widest">
              <MapPin size={12} className="text-brand-500" />
              {isFallback ? (
                <span className="text-rose-500">No restaurants in {address?.split(',')[0]}, showing all results instead</span>
              ) : (
                <>Showing results in <span className="text-white">{address?.split(',')[0] || 'your area'}</span></>
              )}
            </div>
          </div>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="space-y-4">
                <Skeleton className="h-52 w-full rounded-4xl" />
                <Skeleton className="h-6 w-2/3" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-40 text-center bg-red-950/10 border border-red-900/20 rounded-4xl p-10 max-w-xl mx-auto shadow-lifted">
            <div className="text-6xl mb-8">⚠️</div>
            <h3 className="text-2xl font-black text-white italic uppercase tracking-tighter">Database Connection Failed</h3>
            <p className="mt-2 text-sm font-medium text-red-400/80 max-w-md">{error}</p>
            <Button 
              className="mt-10 px-10 py-4 font-black tracking-wider uppercase italic" 
              variant="primary"
              onClick={() => dispatch(listRestaurants({ page: 1, limit: 50 }))}
            >
              RETRY CONNECTION
            </Button>
          </div>
        ) : displayList.length > 0 ? (
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {displayList.map((r) => (
              <motion.div
                key={r._id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3 }}
              >
                <Link to={`/restaurants/${r._id}`}>
                  <RestaurantCard restaurant={r} />
                </Link>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-40 text-center">
            <div className="text-6xl grayscale opacity-20 mb-8">🍽️</div>
            <h3 className="text-2xl font-black text-white italic uppercase tracking-tighter">No restaurants found</h3>
            <p className="mt-2 text-sm font-medium text-muted">Try adjusting your search or filters.</p>
            <Button 
              className="mt-10" 
              variant="secondary"
              onClick={() => { setQ(''); setActiveFilter('All'); }}
            >
              CLEAR ALL FILTERS
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
