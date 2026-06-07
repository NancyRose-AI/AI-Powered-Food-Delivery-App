import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid } from 'recharts';
import { fetchRevenue, fetchSalesChart, fetchOrders } from '../../features/restaurant-dashboard/dashboardSlice';

export default function OverviewPage() {
  const dispatch = useDispatch();
  const { revenue, salesChart, orders } = useSelector((state) => state.restaurantDashboard);

  useEffect(() => {
    dispatch(fetchRevenue(30));
    dispatch(fetchSalesChart(7));
    dispatch(fetchOrders({ limit: 5 }));
  }, [dispatch]);

  const chartData =
    salesChart?.labels?.map((label, i) => ({
      name: label,
      revenue: salesChart.revenue[i],
      orders: salesChart.orders[i]
    })) || [];

  const pendingCount = orders.filter((o) => ['pending', 'confirmed', 'preparing'].includes(o.status)).length;

  return (
    <div>
      <h1 className="mb-8 text-3xl font-bold">Dashboard Overview</h1>

      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Today's Revenue" value={`₹${revenue?.todayRevenue || 0}`} />
        <StatCard title="Today's Orders" value={revenue?.todayOrders || 0} />
        <StatCard title="30-Day Revenue" value={`₹${revenue?.totalRevenue || 0}`} />
        <StatCard title="Active Orders" value={pendingCount} accent />
      </div>

      <div className="mb-8 grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl bg-white p-6 shadow dark:bg-slate-900">
          <h2 className="mb-4 text-lg font-semibold">Revenue (7 days)</h2>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip formatter={(v) => [`₹${v}`, 'Revenue']} />
              <Bar dataKey="revenue" fill="#ea580c" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="rounded-2xl bg-white p-6 shadow dark:bg-slate-900">
          <h2 className="mb-4 text-lg font-semibold">Orders (7 days)</h2>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Line type="monotone" dataKey="orders" stroke="#16a34a" strokeWidth={2} dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl bg-white p-6 shadow dark:bg-slate-900">
          <h2 className="mb-4 text-lg font-semibold">Top Selling Items</h2>
          {salesChart?.topItems?.length ? (
            <ul className="space-y-3">
              {salesChart.topItems.map((item) => (
                <li key={item._id} className="flex justify-between border-b pb-2 dark:border-slate-700">
                  <span>{item._id}</span>
                  <span className="text-slate-500">{item.quantity} sold · ₹{item.revenue}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-slate-500">No sales data yet</p>
          )}
        </div>
        <div className="rounded-2xl bg-white p-6 shadow dark:bg-slate-900">
          <h2 className="mb-4 text-lg font-semibold">Analytics Summary</h2>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between">
              <dt>Avg order value</dt>
              <dd className="font-semibold">₹{revenue?.avgOrderValue || 0}</dd>
            </div>
            <div className="flex justify-between">
              <dt>Total orders (30d)</dt>
              <dd className="font-semibold">{revenue?.totalOrders || 0}</dd>
            </div>
            <div className="flex justify-between">
              <dt>Items sold (30d)</dt>
              <dd className="font-semibold">{revenue?.totalItemsSold || 0}</dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, accent }) {
  return (
    <div className={`rounded-2xl p-6 shadow ${accent ? 'bg-orange-600 text-white' : 'bg-white dark:bg-slate-900'}`}>
      <p className={`text-sm ${accent ? 'text-orange-100' : 'text-slate-500'}`}>{title}</p>
      <p className="mt-2 text-3xl font-bold">{value}</p>
    </div>
  );
}
