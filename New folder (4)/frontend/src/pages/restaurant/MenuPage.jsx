import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchMenu, createMenuItem, updateMenuItem, deleteMenuItem } from '../../features/restaurant-dashboard/dashboardSlice';

const emptyForm = {
  name: '',
  description: '',
  price: '',
  category: 'Main',
  isVegetarian: false,
  stock: 50,
  isAvailable: true
};

export default function MenuPage() {
  const dispatch = useDispatch();
  const { menu } = useSelector((state) => state.restaurantDashboard);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    dispatch(fetchMenu());
  }, [dispatch]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = { ...form, price: Number(form.price), stock: Number(form.stock) };
    if (editingId) {
      await dispatch(updateMenuItem({ id: editingId, data: payload }));
      setEditingId(null);
    } else {
      await dispatch(createMenuItem(payload));
    }
    setForm(emptyForm);
  };

  const startEdit = (item) => {
    setEditingId(item._id);
    setForm({
      name: item.name,
      description: item.description || '',
      price: item.price,
      category: item.category || 'Main',
      isVegetarian: item.isVegetarian,
      stock: item.stock,
      isAvailable: item.isAvailable
    });
  };

  return (
    <div>
      <h1 className="mb-8 text-3xl font-bold">Menu Management</h1>

      <form onSubmit={handleSubmit} className="mb-8 grid gap-4 rounded-2xl bg-white p-6 shadow md:grid-cols-2 dark:bg-slate-900">
        <input placeholder="Item name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required className="rounded-lg border px-4 py-2 dark:border-slate-700 dark:bg-slate-800" />
        <input placeholder="Price" type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required className="rounded-lg border px-4 py-2 dark:border-slate-700 dark:bg-slate-800" />
        <input placeholder="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="rounded-lg border px-4 py-2 dark:border-slate-700 dark:bg-slate-800" />
        <input placeholder="Stock" type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} className="rounded-lg border px-4 py-2 dark:border-slate-700 dark:bg-slate-800" />
        <textarea placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="rounded-lg border px-4 py-2 md:col-span-2 dark:border-slate-700 dark:bg-slate-800" rows={2} />
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={form.isVegetarian} onChange={(e) => setForm({ ...form, isVegetarian: e.target.checked })} />
          Vegetarian
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={form.isAvailable} onChange={(e) => setForm({ ...form, isAvailable: e.target.checked })} />
          Available
        </label>
        <div className="flex gap-2 md:col-span-2">
          <button type="submit" className="rounded-lg bg-orange-600 px-6 py-2 text-white">
            {editingId ? 'Update item' : 'Add item'}
          </button>
          {editingId && (
            <button type="button" onClick={() => { setEditingId(null); setForm(emptyForm); }} className="rounded-lg border px-6 py-2">
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="overflow-x-auto rounded-2xl bg-white shadow dark:bg-slate-900">
        <table className="w-full text-left text-sm">
          <thead className="border-b dark:border-slate-700">
            <tr>
              <th className="p-4">Name</th>
              <th className="p-4">Category</th>
              <th className="p-4">Price</th>
              <th className="p-4">Stock</th>
              <th className="p-4">Status</th>
              <th className="p-4">Actions</th>
            </tr>
          </thead>
          <tbody>
            {menu.map((item) => (
              <tr key={item._id} className="border-b dark:border-slate-800">
                <td className="p-4 font-medium">{item.name}</td>
                <td className="p-4">{item.category}</td>
                <td className="p-4">₹{item.price}</td>
                <td className="p-4">{item.stock}</td>
                <td className="p-4">{item.isAvailable ? 'Available' : 'Hidden'}</td>
                <td className="p-4">
                  <button type="button" onClick={() => startEdit(item)} className="mr-2 text-orange-600">Edit</button>
                  <button type="button" onClick={() => dispatch(deleteMenuItem(item._id))} className="text-red-600">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
