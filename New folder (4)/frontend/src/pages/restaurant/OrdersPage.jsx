import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchOrders, updateOrderStatus } from '../../features/restaurant-dashboard/dashboardSlice';
const STATUS_FLOW = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['preparing', 'cancelled'],
  preparing: ['ready', 'cancelled'],
  ready: ['out_for_delivery'],
  out_for_delivery: ['arrived', 'delivered'],
  arrived: ['delivered']
};

export default function OrdersPage() {
  const dispatch = useDispatch();
  const { orders } = useSelector((state) => state.restaurantDashboard);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    dispatch(fetchOrders({ status: filter || undefined, limit: 50 }));
  }, [dispatch, filter]);

  const handleStatus = (orderId, status) => {
    dispatch(updateOrderStatus({ id: orderId, status }));
  };

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-bold">Order Management</h1>
        <div className="flex gap-2">
          {['', 'pending', 'confirmed', 'preparing', 'ready', 'out_for_delivery', 'arrived', 'delivered'].map((s) => (
            <button
              key={s || 'all'}
              type="button"
              onClick={() => setFilter(s)}
              className={`rounded-lg px-3 py-1.5 text-sm ${filter === s ? 'bg-orange-600 text-white' : 'bg-white dark:bg-slate-800'}`}
            >
              {s || 'All'}
            </button>
          ))}
        </div>
      </div>

      <p className="mb-4 text-sm text-slate-500">Orders update in real time via Socket.IO</p>

      <div className="space-y-4">
        {orders.length === 0 ? (
          <p className="rounded-2xl bg-white p-8 text-center text-slate-500 dark:bg-slate-900">No orders found</p>
        ) : (
          orders.map((order) => (
            <div key={order._id} className="rounded-2xl bg-white p-6 shadow dark:bg-slate-900">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="font-mono text-sm text-orange-600">#{order._id.slice(-8)}</p>
                  <p className="mt-1 font-semibold">{order.userId?.name || order.userId?.email || 'Customer'}</p>
                  <p className="text-sm text-slate-500">{new Date(order.createdAt).toLocaleString()}</p>
                  <p className="mt-2 text-sm">{order.deliveryAddress}</p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold">₹{order.total}</p>
                  <span className="mt-1 inline-block rounded-full bg-slate-100 px-3 py-1 text-sm capitalize dark:bg-slate-800">
                    {order.status.replace(/_/g, ' ')}
                  </span>
                </div>
              </div>
              <ul className="mt-4 border-t pt-4 dark:border-slate-700">
                {order.items?.map((item, i) => (
                  <li key={i} className="flex justify-between text-sm">
                    <span>{item.name} × {item.quantity}</span>
                    <span>₹{item.price * item.quantity}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex flex-wrap gap-2">
                {(STATUS_FLOW[order.status] || []).map((next) => (
                  <button
                    key={next}
                    type="button"
                    onClick={() => handleStatus(order._id, next)}
                    className="rounded-lg bg-orange-600 px-4 py-2 text-sm text-white hover:bg-orange-700"
                  >
                    Mark {next.replace(/_/g, ' ')}
                  </button>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
