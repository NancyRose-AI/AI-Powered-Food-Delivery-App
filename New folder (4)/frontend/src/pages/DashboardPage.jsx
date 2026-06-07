import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import { getAIRecommendations } from '../features/restaurant/restaurantSlice';
import Card from '../components/ui/Card';
import FoodImg from '../components/ui/FoodImg';

export default function DashboardPage() {
  const dispatch = useDispatch();
  const { recommendations } = useSelector((state) => state.restaurant);
  const { isAuthenticated } = useSelector((state) => state.auth);

  useEffect(() => {
    if (isAuthenticated) dispatch(getAIRecommendations());
  }, [dispatch, isAuthenticated]);

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <h1 className="mb-2 text-3xl font-extrabold tracking-tight text-foreground">Dashboard</h1>
        <p className="mb-8 text-sm text-muted">{recommendations?.reason || 'Your personalized food hub'}</p>

        <div className="mb-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Link to="/restaurants" className="rounded-3xl bg-gradient-to-br from-brand-600 via-brand-500 to-brand-300 p-6 text-white shadow-lifted transition hover:-translate-y-0.5">
            <h3 className="font-extrabold">Browse Restaurants</h3>
            <p className="mt-1 text-sm text-white/85">Explore menus near you</p>
          </Link>
          <Link to="/cart">
            <Card className="p-6 transition hover:-translate-y-0.5 hover:shadow-lifted">
              <h3 className="font-extrabold text-foreground">Your Cart</h3>
              <p className="mt-1 text-sm text-muted">Review items & checkout</p>
            </Card>
          </Link>
          <Link to="/orders">
            <Card className="p-6 transition hover:-translate-y-0.5 hover:shadow-lifted">
              <h3 className="font-extrabold text-foreground">Order History</h3>
              <p className="mt-1 text-sm text-muted">Past orders & ratings</p>
            </Card>
          </Link>
        </div>

        {recommendations?.restaurants?.length > 0 && (
          <section className="mb-10">
            <h2 className="mb-4 text-xl font-semibold">AI Recommended Restaurants</h2>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {recommendations.restaurants.map((r) => (
                <Link key={r._id} to={`/restaurants/${r._id}`} className="group">
                  <Card className="overflow-hidden transition group-hover:-translate-y-0.5 group-hover:shadow-lifted">
                    <FoodImg src={r.image} alt={r.name} type="restaurant" className="h-36 w-full object-cover" />
                    <div className="p-5">
                      <h3 className="font-extrabold text-foreground">{r.name}</h3>
                      <p className="text-sm text-muted">⭐ {r.rating?.toFixed(1)} · {r.minPrepTime || r.maxPrepTime ? `Prep: ${r.minPrepTime || 0}-${r.maxPrepTime || 0} min` : `${r.deliveryTime} min`}</p>
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
          </section>
        )}

        {recommendations?.foods?.length > 0 && (
          <section>
            <h2 className="mb-4 text-xl font-semibold">Recommended Dishes</h2>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {recommendations.foods.map((f) => (
                <Card key={f._id} className="p-5">
                  <h3 className="font-extrabold text-foreground">{f.name}</h3>
                  <p className="text-sm text-muted">{f.restaurantId?.name}</p>
                  <p className="mt-1 font-extrabold text-brand-700 dark:text-brand-300">₹{f.price}</p>
                </Card>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
