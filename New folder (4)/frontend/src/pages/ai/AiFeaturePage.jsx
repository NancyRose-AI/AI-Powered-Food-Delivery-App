import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { getAIRecommendations } from '../../features/restaurant/restaurantSlice';
import { syncAddToCart } from '../../features/cart/cartSlice';
import TopBar from '../../components/ui/TopBar';
import FoodCard from '../../components/cards/FoodCard';
import axios from 'axios';

export default function AiFeaturePage() {
  const { feature } = useParams();
  const dispatch = useDispatch();
  const { recommendations, loading } = useSelector((state) => state.restaurant);

  useEffect(() => {
    if (feature === 'ai-recommendations') {
      dispatch(getAIRecommendations());
    }
  }, [dispatch, feature]);

  const handleAddToCart = (food) => {
    dispatch(syncAddToCart({ 
        foodId: food._id, 
        restaurantId: food.restaurantId?._id || food.restaurantId, 
        name: food.name,
        price: food.price,
        image: food.image
    }));
  };

  const renderContent = () => {
    if (loading) {
      return <div className="p-8 text-center text-brand-300">Loading...</div>;
    }

    if (feature === 'ai-recommendations') {
      if (!recommendations || recommendations.hasHistory === false) {
        return (
          <div className="p-12 text-center bg-brand-900/10 rounded-3xl border border-brand-500/10">
            <p className="text-xl font-bold text-white">No recommendation data available yet.</p>
            <p className="text-brand-300 mt-2">Start searching restaurants and placing orders to unlock personalized AI recommendations.</p>
          </div>
        );
      }

      return (
        <div className="space-y-12">
            {recommendations.foods?.length > 0 && (
                <section>
                    <h2 className="text-xl font-black text-white italic uppercase tracking-tighter mb-6">🤖 Recommended For You</h2>
                    <p className="text-brand-400 mb-4 text-sm font-medium">{recommendations.reason}</p>
                    <div className="grid gap-6 sm:grid-cols-2">
                        {recommendations.foods.map(food => (
                            <div key={food._id}>
                                <FoodCard food={food} onAdd={handleAddToCart} />
                                <p className="text-xs text-brand-500 mt-1 italic">{food.aiReason || recommendations.reason}</p>
                            </div>
                        ))}
                    </div>
                </section>
            )}
            {recommendations.restaurants?.length > 0 && (
                <section>
                    <h2 className="text-xl font-black text-white italic uppercase tracking-tighter mb-6">🍴 Recommended Restaurants</h2>
                    <div className="grid gap-6 sm:grid-cols-2">
                         {recommendations.restaurants.map(rest => (
                            <div key={rest._id} className="p-6 rounded-3xl bg-brand-900/10 border border-brand-500/10">
                                <h3 className="text-lg font-black text-white">{rest.name}</h3>
                                <p className="text-sm text-brand-300 mt-1">{rest.cuisines?.join(', ')}</p>
                            </div>
                         ))}
                    </div>
                </section>
            )}
        </div>
      );
    }
    
    if (feature === 'trending-near-you') {
        return <TrendingSection />;
    }
    
    return <div className="text-brand-200">Content for {feature} coming soon.</div>;
  };

  return (
    <div className="min-h-screen bg-surface">
      <TopBar title={feature.toUpperCase().replace('-', ' ')} backTo={-1} />
      <main className="mx-auto max-w-7xl px-6 py-24">
        {renderContent()}
      </main>
    </div>
  );
}
// ... rest of file

function TrendingSection() {
    const [dataState, setDataState] = useState(null);
    const [error, setError] = useState(null);
    
    useEffect(() => {
        const fetchData = async () => {
            try {
                const res = await axios.get('/api/user/trending');
                setDataState(res.data.data);
            } catch (err) {
                setError(err.message);
            }
        };
        fetchData();
    }, []);

    if (error) return <div className="text-rose-500">Error loading trending data: {error}</div>;
    if (!dataState) return <div className="text-brand-300">Loading...</div>;
    if (dataState.restaurants.length === 0) return <div className="text-brand-300">No trending restaurants found near your current location.</div>;

    return (
        <div className="space-y-12">
            <section>
                <h2 className="text-xl font-black text-white italic uppercase tracking-tighter mb-6">
                    🔥 Trending Near You
                </h2>
                <div className="grid gap-4">
                    {dataState.restaurants.map(rest => (
                        <div key={rest._id} className="p-4 rounded-2xl bg-brand-900/10 border border-brand-500/10 flex justify-between items-center">
                            <div>
                                <span className="font-bold text-white block">{rest.name}</span>
                                <span className="text-brand-400 text-xs">★ {rest.rating?.toFixed(1)}</span>
                            </div>
                            <div className="text-brand-300 text-sm text-right">
                                {rest.distance} km<br />
                                {rest.deliveryTime} min
                            </div>
                        </div>
                    ))}
                </div>
            </section>
        </div>
    );
}
