import { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { Star, IndianRupee, MapPin, Clock, ShieldCheck } from 'lucide-react';
import TopBar from '../components/ui/TopBar';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import FoodImg from '../components/ui/FoodImg';
import Skeleton from '../components/ui/Skeleton';
import { getFoodDetails } from '../features/restaurant/restaurantSlice';
import { addToCart } from '../features/cart/cartSlice';

export default function FoodDetailsScreen() {
  const { foodId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  
  const { currentFood: food, loading } = useSelector((state) => state.restaurant);

  useEffect(() => {
    dispatch(getFoodDetails(foodId));
  }, [dispatch, foodId]);

  const handleAddToCart = async () => {
    if (!food) return;
    await dispatch(addToCart({ 
        foodId: food._id,
        quantity: 1,
        restaurantId: food.restaurantId?._id || food.restaurantId
    }));
    navigate('/cart');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-surface">
        <TopBar transparent title="LOADING..." backTo="/home" />
        <div className="mx-auto max-w-lg px-6 py-24">
            <Skeleton className="h-72 w-full rounded-4xl mb-8" />
            <Skeleton className="h-10 w-3/4 mb-4" />
            <Skeleton className="h-6 w-1/2 mb-8" />
            <Skeleton className="h-40 w-full rounded-3xl" />
        </div>
      </div>
    );
  }

  if (!food) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-surface text-white p-6">
        <div className="text-6xl mb-8 opacity-20">🍽️</div>
        <h2 className="text-2xl font-black italic uppercase tracking-tighter mb-4">Food Item Not Found</h2>
        <Button variant="secondary" onClick={() => navigate('/home')}>EXPLORE MENU</Button>
      </div>
    );
  }

  const { name, price, description, image, rating, reviews, isVegetarian, restaurantId } = food;

  return (
    <div className="min-h-screen bg-surface">
      <TopBar transparent title={name?.toUpperCase()} backTo="/home" />
      
      <div className="mx-auto max-w-lg px-6 py-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="relative mb-8 h-80 overflow-hidden rounded-[3rem] shadow-premium">
            <FoodImg
              src={image}
              alt={name}
              type="food"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-surface via-transparent to-transparent opacity-60" />
            
            <div className="absolute top-6 left-6 flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 backdrop-blur-md border border-white/10">
              <div className={`h-2.5 w-2.5 rounded-full ${isVegetarian ? 'bg-green-500' : 'bg-rose-500'}`} />
              <span className="text-[10px] font-black text-white uppercase tracking-widest">
                {isVegetarian ? 'Pure Veg' : 'Non-Veg'}
              </span>
            </div>
          </div>

          <div className="space-y-8">
            <div>
              <div className="flex items-start justify-between">
                <h1 className="text-4xl font-black text-white italic tracking-tighter uppercase leading-tight">
                  {name}
                </h1>
                <div className="flex flex-col items-end gap-1">
                  <div className="flex items-center gap-1 rounded-2xl bg-brand-600 px-3 py-1.5 text-xs font-black text-white shadow-premium">
                    <Star size={14} fill="currentColor" /> {rating?.toFixed(1)}
                  </div>
                  <span className="text-[10px] font-bold text-muted/60">({reviews || 1200} Reviews)</span>
                </div>
              </div>

              {restaurantId?.name && (
                <div 
                  onClick={() => navigate(`/restaurants/${restaurantId._id || restaurantId}`)}
                  className="mt-4 flex cursor-pointer items-center gap-2 text-sm font-black text-brand-500 uppercase tracking-widest hover:opacity-80 transition-opacity"
                >
                  <MapPin size={16} />
                  🏪 {restaurantId.name}
                </div>
              )}
            </div>

            <div className="rounded-[2.5rem] bg-white/5 border border-white/5 p-8 backdrop-blur-3xl shadow-premium">
                <h3 className="text-xs font-black text-white/40 uppercase tracking-[0.2em] mb-4">Description</h3>
                <p className="text-muted leading-relaxed font-medium">
                  {description || 'Authentic flavors crafted with fresh ingredients and traditional recipes. A perfect choice for food enthusiasts.'}
                </p>
                
                <div className="mt-10 flex items-center justify-between border-t border-white/5 pt-8">
                  <div className="flex items-center gap-3">
                    <div className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-500/10 text-brand-500">
                      <Clock size={20} />
                    </div>
                    <div>
                      <div className="text-[10px] font-black text-white/40 uppercase tracking-widest">PREP TIME</div>
                      <div className="text-sm font-black text-white uppercase">25-30 MINS</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="grid h-12 w-12 place-items-center rounded-2xl bg-green-500/10 text-green-500">
                      <ShieldCheck size={20} />
                    </div>
                    <div>
                      <div className="text-[10px] font-black text-white/40 uppercase tracking-widest">QUALITY</div>
                      <div className="text-sm font-black text-white uppercase">VERIFIED</div>
                    </div>
                  </div>
                </div>
            </div>

            <div className="flex items-center justify-between gap-8 pt-8">
              <div className="flex flex-col">
                <span className="text-[10px] font-black text-white/40 uppercase tracking-widest mb-1">Price per unit</span>
                <div className="flex items-center gap-1 text-4xl font-black text-white italic">
                  <span className="text-xl text-brand-500 mr-1">₹</span>
                  {price}
                </div>
              </div>
              
              <Button 
                size="lg"
                className="flex-1 rounded-3xl py-6 text-lg font-black italic shadow-premium" 
                onClick={handleAddToCart}
              >
                ADD TO CART
              </Button>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
