import { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import TopBar from '../components/ui/TopBar';
import FoodCard from '../components/cards/FoodCard';
import Skeleton from '../components/ui/Skeleton';
import { searchFoods } from '../features/restaurant/restaurantSlice';
import { addToCart } from '../features/cart/cartSlice';

export default function CategoryListingScreen() {
  const { category } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { searchResults: foods, loading } = useSelector((state) => state.restaurant);

  useEffect(() => {
    dispatch(searchFoods({ query: category }));
  }, [dispatch, category]);

  const handleAddToCart = (food) => {
    dispatch(addToCart({ 
        foodId: food._id,
        quantity: 1,
        restaurantId: food.restaurantId?._id || food.restaurantId
    }));
  };

  return (
    <div className="min-h-screen bg-surface">
      <TopBar title={category.toUpperCase()} backTo="/home" />
      <div className="mx-auto max-w-7xl px-6 py-24 sm:px-8">
        
        {loading ? (
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Skeleton key={i} className="h-48 rounded-3xl" />
            ))}
          </div>
        ) : foods.length > 0 ? (
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {foods.map((f) => (
              <div key={f._id} onClick={(e) => {
                if (e.target.tagName !== 'BUTTON') navigate(`/food/${f._id}`);
              }} className="cursor-pointer">
                <FoodCard 
                  food={f} 
                  onAdd={() => handleAddToCart(f)}
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-40 text-center">
            <div className="text-6xl grayscale opacity-20 mb-8">🍕</div>
            <h3 className="text-2xl font-black text-white italic uppercase tracking-tighter">No {category} found</h3>
            <p className="mt-2 text-sm font-medium text-muted">Check back later for fresh additions!</p>
          </div>
        )}
      </div>
    </div>
  );
}
