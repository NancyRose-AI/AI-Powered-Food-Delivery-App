import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import TopBar from '../components/ui/TopBar';
import { getOrderHistory } from '../features/orders/ordersSlice';
import Card from '../components/ui/Card';

export default function OrderHistoryPage() {
  const dispatch = useDispatch();
  const { orderHistory, loading } = useSelector((state) => state.orders);

  useEffect(() => {
    dispatch(getOrderHistory({ page: 1, limit: 20 }));
  }, [dispatch]);

  return (
    <div className="min-h-screen bg-surface">
      <TopBar title="Order History" backTo={-1} />
      <main className="mx-auto max-w-4xl px-4 py-24 sm:px-6 lg:px-8">
        {loading ? (
          <p>Loading orders...</p>
        ) : orderHistory.length === 0 ? (
          <Card className="p-8 text-center">
            <p className="text-slate-600">No orders yet</p>
            <Link to="/restaurants" className="mt-4 inline-block font-semibold text-brand-700 hover:underline dark:text-brand-300">
              Browse restaurants
            </Link>
          </Card>
        ) : (
          <div className="space-y-4">
            {orderHistory.map((order) => (
              <Link
                key={order._id}
                to={`/orders/${order._id}/track`}
                className="block rounded-3xl border border-white/5 bg-white/5 p-6 shadow-soft backdrop-blur transition hover:-translate-y-0.5 hover:shadow-lifted"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-extrabold text-white">{order.restaurantId?.name || 'Restaurant'}</p>
                    <p className="text-sm text-slate-400">{new Date(order.createdAt).toLocaleString()}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-extrabold text-white">₹{order.total}</p>
                    <p className="text-sm font-semibold capitalize text-brand-400">{order.status.replace(/_/g, ' ')}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
