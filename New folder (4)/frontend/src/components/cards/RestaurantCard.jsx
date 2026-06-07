import { Star, Clock, IndianRupee } from 'lucide-react';
import { motion } from 'framer-motion';
import Card from '../ui/Card';
import FoodImg from '../ui/FoodImg';

export default function RestaurantCard({ restaurant }) {
  const {
    name,
    image,
    rating,
    reviews,
    deliveryTime,
    cuisines = [],
    isOpen = true,
    offer
  } = restaurant;

  const hasOffer = offer && offer.isActive && offer.discount > 0;

  return (
    <Card className="group overflow-hidden p-0 border-none bg-white/5 backdrop-blur-md" hover={true}>
      <div className="relative h-56 overflow-hidden">
        <FoodImg
          src={image}
          alt={name}
          type="restaurant"
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-surface via-transparent to-transparent opacity-60" />
        
        {hasOffer && (
          <div className="absolute top-4 left-4">
            <span className="flex items-center gap-1 rounded-lg bg-rose-600 px-3 py-1.5 text-[10px] font-black text-white shadow-premium uppercase tracking-wider">
              🔥 {offer.discount}% OFF
            </span>
          </div>
        )}

        {!isOpen && (
          <div className="absolute inset-0 grid place-items-center bg-black/60 backdrop-blur-sm">
            <span className="rounded-full bg-white/10 px-6 py-2 text-sm font-black tracking-widest text-white border border-white/10">
              CLOSED
            </span>
          </div>
        )}

        <div className="absolute bottom-4 left-4 right-4">
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1 rounded-md bg-brand-600 px-2 py-0.5 text-[10px] font-black text-white">
              <Star size={10} fill="currentColor" /> {(rating || 4.5).toFixed(1)}
            </span>
            <span className="text-[10px] font-bold text-white/80">({reviews || 0} Reviews)</span>
          </div>
        </div>
      </div>
      
      <div className="p-5">
        <div className="flex items-start justify-between">
          <div>
            <h4 className="text-xl font-black tracking-tight text-white uppercase italic">
              {name}
            </h4>
            <p className="mt-1 text-xs font-bold text-muted/80">
              {cuisines.join(' • ') || 'Various Cuisines'}
            </p>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between">
          <div className="flex items-center gap-2 text-[10px] font-black text-white/60 uppercase tracking-widest">
            <Clock size={12} className="text-brand-500" />
            🍽️ {restaurant.minPrepTime && restaurant.maxPrepTime ? `Preparation: ${restaurant.minPrepTime}-${restaurant.maxPrepTime} mins` : `Preparation: ${deliveryTime || 30} mins`}
          </div>
          <motion.div 
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="rounded-xl bg-brand-600 px-4 py-2 text-[10px] font-black text-white shadow-premium uppercase tracking-widest"
          >
            View Menu
          </motion.div>
        </div>
      </div>
    </Card>
  );
}
