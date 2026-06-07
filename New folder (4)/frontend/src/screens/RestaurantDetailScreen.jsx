import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams, Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Star, Clock, Info, MessageCircle, MapPin, Search, ChevronRight } from 'lucide-react';
import TopBar from '../components/ui/TopBar';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import FoodCard from '../components/cards/FoodCard';
import Skeleton from '../components/ui/Skeleton';
import Chip from '../components/ui/Chip';
import FoodImg from '../components/ui/FoodImg';
import { getRestaurantDetails } from '../features/restaurant/restaurantSlice';
import { addToCart } from '../features/cart/cartSlice';

export default function RestaurantDetailScreen() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { currentRestaurant: r, loading } = useSelector((state) => state.restaurant);
  const [activeCategory, setActiveCategory] = useState('All');
  const [search, setSearch] = useState('');

  const { scrollY } = useScroll();
  const heroY = useTransform(scrollY, [0, 300], [0, 100]);
  const heroOpacity = useTransform(scrollY, [0, 300], [1, 0.3]);

  useEffect(() => {
    dispatch(getRestaurantDetails(id));
  }, [dispatch, id]);

  const handleAddToCart = (food) => {
    dispatch(addToCart({
      foodId: food._id,
      quantity: 1,
      restaurantId: id
    }));
  };

  const menu = r?.menu || [];
  
  const categories = useMemo(() => {
    const cats = ['All', ...new Set(menu.map(f => f.category))];
    return cats.sort((a, b) => {
      if (a === 'All') return -1;
      if (b === 'All') return 1;
      return a.localeCompare(b);
    });
  }, [menu]);

  const sections = useMemo(() => {
    return {
      bestSellers: menu.filter(f => f.rating >= 4.7).slice(0, 4),
      topRated: menu.filter(f => f.rating >= 4.5).slice(0, 4),
      newArrivals: menu.slice(-4).reverse(),
      offers: menu.filter(f => f.price < 200).slice(0, 4)
    };
  }, [menu]);

  const filteredMenu = useMemo(() => {
    let filtered = menu;
    if (activeCategory !== 'All') {
      filtered = filtered.filter(f => f.category === activeCategory);
    }
    if (search.trim()) {
      filtered = filtered.filter(f => f.name.toLowerCase().includes(search.toLowerCase()));
    }
    return filtered;
  }, [menu, activeCategory, search]);

  if (loading || !r) {
    return (
      <div className="min-h-screen bg-surface">
        <TopBar transparent backTo="/restaurants" />
        <div className="pt-24 px-6 sm:px-8">
          <Skeleton className="h-64 w-full rounded-4xl" />
          <div className="mt-8 space-y-4">
            <Skeleton className="h-10 w-1/3" />
            <Skeleton className="h-6 w-1/2" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface">
      <TopBar 
        transparent={scrollY.get() < 200} 
        title={scrollY.get() >= 200 ? r.name : ''} 
        backTo="/restaurants"
      />

      {/* Parallax Hero */}
      <section className="relative h-[50vh] w-full overflow-hidden">
        <motion.div style={{ y: heroY, opacity: heroOpacity }} className="h-full w-full">
          <FoodImg
            src={r.image}
            alt={r.name}
            type="restaurant"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/40 to-transparent" />
        </motion.div>

        <div className="absolute inset-x-0 bottom-0 px-6 pb-12 sm:px-8">
          <div className="mx-auto max-w-7xl">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <div className="flex flex-wrap gap-2">
                <span className="flex items-center gap-1 rounded-full bg-brand-600 px-3 py-1 text-xs font-black text-white shadow-premium">
                  <Star size={12} fill="currentColor" /> {(r.rating || 4.5).toFixed(1)} ({r.reviews || 0} Reviews)
                </span>
                <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-black text-white backdrop-blur-md border border-white/10">
                  🍽️ Preparation: {r.minPrepTime || 15}-{r.maxPrepTime || 35} mins
                </span>
              </div>
              <h1 className="mt-4 text-5xl font-black tracking-tighter text-white sm:text-7xl uppercase italic">
                {r.name}
              </h1>
              <p className="mt-4 flex items-center gap-2 text-sm font-bold text-muted uppercase tracking-widest">
                <MapPin size={14} className="text-brand-500" />
                {r.address || 'Anna Nagar, Chennai'}
              </p>
              <p className="mt-2 max-w-2xl text-sm font-medium text-muted/80 leading-relaxed">
                {r.description || 'Authentic flavors delivered right to your doorstep. Experience the finest dining from the comfort of your home.'}
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="relative z-10 -mt-8 rounded-t-[4rem] bg-surface px-6 pt-16 sm:px-8">
        <div className="mx-auto max-w-7xl">
          
          {/* Special Sections */}
          <div className="mb-16 space-y-16">
            {sections.bestSellers.length > 0 && (
              <div>
                <h2 className="mb-8 text-2xl font-black text-white italic uppercase tracking-tighter flex items-center gap-3">
                  <span className="text-rose-500">🔥</span> Best Sellers
                </h2>
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-2">
                  {sections.bestSellers.map(f => (
                    <FoodCard key={f._id} food={f} onAdd={handleAddToCart} />
                  ))}
                </div>
              </div>
            )}

            {sections.topRated.length > 0 && (
              <div>
                <h2 className="mb-8 text-2xl font-black text-white italic uppercase tracking-tighter flex items-center gap-3">
                  <span className="text-brand-500">⭐</span> Top Rated Items
                </h2>
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-2">
                  {sections.topRated.map(f => (
                    <FoodCard key={f._id} food={f} onAdd={handleAddToCart} />
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Menu Explorer */}
          <div className="mb-10 flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between border-t border-white/5 pt-16">
            <div className="flex flex-col gap-4">
              <h3 className="text-3xl font-black text-white italic uppercase tracking-tighter">Explore Menu</h3>
              <div className="flex gap-3 overflow-x-auto pb-4 no-scrollbar">
                {categories.map((c) => (
                  <Chip 
                    key={c} 
                    active={activeCategory === c} 
                    onClick={() => setActiveCategory(c)}
                    className="px-8 py-3 text-xs font-black tracking-widest uppercase italic whitespace-nowrap"
                  >
                    {c}
                  </Chip>
                ))}
              </div>
            </div>
            
            <div className="relative w-full lg:max-w-md">
              <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-brand-500" size={20} />
              <input
                type="text"
                placeholder="Search in menu..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-2xl bg-white/5 border border-white/5 px-16 py-4 text-sm font-bold text-white shadow-premium backdrop-blur-3xl focus:border-brand-600/50 focus:outline-none focus:ring-4 focus:ring-brand-600/10"
              />
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2 pb-40">
            {filteredMenu.length > 0 ? (
              filteredMenu.map((f) => (
                <FoodCard key={f._id} food={f} onAdd={handleAddToCart} />
              ))
            ) : (
              <div className="col-span-full py-40 text-center">
                <p className="text-2xl font-black text-white/20 uppercase tracking-widest italic">
                  No items found in this category
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Floating Action Button (Cart Preview) */}
      <motion.div 
        initial={{ y: 100 }}
        animate={{ y: 0 }}
        className="fixed bottom-12 left-1/2 -translate-x-1/2 z-50 w-full max-w-md px-4"
      >
        <Link to="/cart">
          <div className="premium-gradient flex items-center justify-between rounded-3xl px-8 py-6 shadow-premium transition-transform hover:scale-105 active:scale-95">
            <div className="flex items-center gap-4">
              <div className="grid h-12 w-12 place-items-center rounded-2xl bg-white/20 backdrop-blur-sm">
                <Search size={24} className="text-white" />
              </div>
              <div className="text-left">
                <div className="text-xs font-black text-white/80 tracking-widest">PROCEED TO CART</div>
                <div className="text-lg font-black text-white uppercase italic">View Your Order</div>
              </div>
            </div>
            <ChevronRight size={28} className="text-white" />
          </div>
        </Link>
      </motion.div>
    </div>
  );
}
