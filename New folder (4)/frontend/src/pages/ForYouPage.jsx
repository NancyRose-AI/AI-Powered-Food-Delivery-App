import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { NavigationOff, Utensils } from 'lucide-react';
import TopBar from '../components/ui/TopBar';
import Button from '../components/ui/Button';
import OrderTrackingScreen from '../screens/OrderTrackingScreen';
import { apiClient } from '../services/api';

export default function ForYouPage() {
  const navigate = useNavigate();
  const [activeOrder, setActiveOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchActiveOrder = async () => {
      try {
        const { data } = await apiClient.get('/user/orders?limit=1');
        if (data.success && data.data?.orders?.length > 0) {
          const latest = data.data.orders[0];
          if (latest.status !== 'delivered' && latest.status !== 'cancelled') {
            setActiveOrder(latest);
          }
        }
      } catch (err) {
        console.error('Failed to fetch orders for tracking', err);
      } finally {
        setLoading(false);
      }
    };
    fetchActiveOrder();
  }, []);

  return (
    <div className="min-h-screen bg-[#0f1115] text-white">
      <TopBar title="FOR YOU" backTo="/" />
      
      {loading ? (
        <div className="flex h-screen items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-brand-500"></div>
        </div>
      ) : activeOrder ? (
        <OrderTrackingScreen embeddedOrderId={activeOrder._id} />
      ) : (
        <main className="mx-auto max-w-lg px-6 py-32 text-center flex flex-col items-center justify-center">
          <div className="w-24 h-24 rounded-full bg-white/5 flex items-center justify-center mb-8 border border-white/10 shadow-[0_0_40px_rgba(255,255,255,0.05)]">
            <NavigationOff className="w-10 h-10 text-muted" />
          </div>
          
          <h1 className="text-3xl font-black italic uppercase tracking-tighter text-white mb-4">
            No Active Orders
          </h1>
          
          <p className="text-brand-300 mb-10 max-w-xs leading-relaxed">
            Place an order to access live tracking and AI delivery predictions on this dashboard.
          </p>

          <div className="flex flex-col gap-4 w-full">
            <Link to="/restaurants" className="w-full">
              <Button variant="primary" className="w-full py-5 text-lg shadow-premium">
                <Utensils className="w-5 h-5 mr-2" /> BROWSE RESTAURANTS
              </Button>
            </Link>
          </div>
        </main>
      )}
    </div>
  );
}
