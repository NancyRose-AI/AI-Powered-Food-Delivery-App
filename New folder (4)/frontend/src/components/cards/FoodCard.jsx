import { motion } from 'framer-motion';
import { Star, IndianRupee } from 'lucide-react';
import Card from '../ui/Card';
import FoodImg from '../ui/FoodImg';

export default function FoodCard({ food, onAdd }) {
  const {
    name,
    price,
    description = 'Delicious food made with fresh ingredients.',
    image,
    rating = 4.5,
    reviews = 0,
    isVegetarian = true,
    restaurantId,
    preparationTime
  } = food;

  return (
    <Card className="group relative flex flex-col sm:flex-row gap-6 p-6 border-none bg-white/5 backdrop-blur-md" hover={true}>
      <div className="relative h-32 w-full shrink-0 overflow-hidden rounded-3xl sm:h-32 sm:w-32">
        <FoodImg
          src={image}
          alt={name}
          type="food"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        <div className="absolute top-2 left-2 h-4 w-4 rounded-sm border border-current p-0.5 flex items-center justify-center bg-white/10 backdrop-blur-sm">
          <div className={`h-full w-full rounded-full ${isVegetarian ? 'bg-green-500' : 'bg-rose-500'}`} />
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between">
        <div>
          <div className="flex items-start justify-between">
            <div>
              <h5 className="text-lg font-black tracking-tight text-white uppercase italic">{name}</h5>
              {restaurantId?.name && (
                <p className="text-[10px] font-black text-brand-500 uppercase tracking-widest mt-0.5">
                  🏪 {restaurantId.name}
                </p>
              )}
            <div className="flex items-center gap-1 rounded-full bg-white/5 px-2 py-0.5 text-[10px] font-black text-white border border-white/5 mt-1">
              🍽️ {preparationTime || 15} mins
            </div>
            </div>
            <div className="flex flex-col items-end gap-1">
            <div className="flex items-center gap-1 rounded-full bg-white/5 px-2 py-0.5 text-[10px] font-black text-brand-500 border border-white/5">
              <Star size={10} fill="currentColor" /> {rating?.toFixed(1)}
            </div>
            <span className="text-[9px] font-bold text-muted/60">({reviews || 0} Reviews)</span>
            </div>
            </div>
            <p className="mt-1 line-clamp-2 text-xs font-medium text-muted/70">
            {description}
            </p>
        </div>

        <div className="mt-4 flex items-center justify-between">
          <div className="flex items-center gap-0.5 text-xl font-black text-white italic">
            <span className="text-sm text-brand-500 mr-1">₹</span>
            {price}
          </div>
          
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={(e) => {
              e.stopPropagation();
              onAdd && onAdd(food);
            }}
            className="rounded-xl bg-brand-600 px-6 py-2.5 text-xs font-black text-white shadow-premium uppercase tracking-widest"
          >
            Add To Cart
          </motion.button>
        </div>
      </div>
    </Card>
  );
}
