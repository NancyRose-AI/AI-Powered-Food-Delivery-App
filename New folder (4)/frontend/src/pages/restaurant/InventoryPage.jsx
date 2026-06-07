import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchInventory, updateStock } from '../../features/restaurant-dashboard/dashboardSlice';

export default function InventoryPage() {
  const dispatch = useDispatch();
  const { inventory } = useSelector((state) => state.restaurantDashboard);
  const [editing, setEditing] = useState(null);

  useEffect(() => {
    dispatch(fetchInventory());
  }, [dispatch]);

  const handleSave = (id) => {
    dispatch(updateStock({ id, data: { stock: editing.stock } }));
    setEditing(null);
  };

  const { summary, items } = inventory;

  return (
    <div>
      <h1 className="mb-8 text-3xl font-bold">Inventory Management</h1>

      <div className="mb-8 grid gap-4 sm:grid-cols-4">
        <SummaryCard label="Total tracked" value={summary?.total || 0} />
        <SummaryCard label="In stock" value={summary?.inStock || 0} color="green" />
        <SummaryCard label="Low stock" value={summary?.lowStock || 0} color="amber" />
        <SummaryCard label="Out of stock" value={summary?.outOfStock || 0} color="red" />
      </div>

      <div className="space-y-3">
        {items?.map((item) => (
          <div
            key={item._id}
            className={`flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-white p-4 shadow dark:bg-slate-900 ${
              item.status === 'out_of_stock' ? 'border-l-4 border-red-500' : item.status === 'low_stock' ? 'border-l-4 border-amber-500' : ''
            }`}
          >
            <div>
              <p className="font-semibold">{item.name}</p>
              <p className="text-sm capitalize text-slate-500">{item.status.replace(/_/g, ' ')}</p>
            </div>
            {editing?._id === item._id ? (
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  value={editing.stock}
                  onChange={(e) => setEditing({ ...editing, stock: Number(e.target.value) })}
                  className="w-24 rounded border px-2 py-1 dark:bg-slate-800"
                />
                <button type="button" onClick={() => handleSave(item._id)} className="rounded bg-orange-600 px-3 py-1 text-white text-sm">
                  Save
                </button>
                <button type="button" onClick={() => setEditing(null)} className="text-sm">Cancel</button>
              </div>
            ) : (
              <div className="flex items-center gap-4">
                <span className="text-lg font-bold">{item.stock} units</span>
                <span className="text-sm text-slate-500">Alert at {item.lowStockThreshold}</span>
                <button type="button" onClick={() => setEditing({ _id: item._id, stock: item.stock })} className="text-orange-600 text-sm">
                  Update stock
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function SummaryCard({ label, value, color }) {
  const colors = { green: 'text-green-600', amber: 'text-amber-600', red: 'text-red-600' };
  return (
    <div className="rounded-2xl bg-white p-4 shadow dark:bg-slate-900">
      <p className="text-sm text-slate-500">{label}</p>
      <p className={`text-2xl font-bold ${colors[color] || ''}`}>{value}</p>
    </div>
  );
}
