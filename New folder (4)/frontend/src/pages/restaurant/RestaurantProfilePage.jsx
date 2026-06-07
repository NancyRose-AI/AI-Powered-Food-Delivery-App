import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProfile, updateProfile } from '../../features/restaurant-dashboard/dashboardSlice';

export default function RestaurantProfilePage() {
  const dispatch = useDispatch();
  const profile = useSelector((state) => state.restaurantDashboard.profile);
  const [form, setForm] = useState({});

  useEffect(() => {
    dispatch(fetchProfile());
  }, [dispatch]);

  useEffect(() => {
    if (profile) {
      setForm({
        name: profile.name || '',
        description: profile.description || '',
        address: profile.address || '',
        phone: profile.phone || '',
        email: profile.email || '',
        deliveryTime: profile.deliveryTime || 30,
        deliveryFee: profile.deliveryFee || 40,
        minOrder: profile.minOrder || 100,
        isOpen: profile.isOpen !== false,
        cuisines: (profile.cuisines || []).join(', ')
      });
    }
  }, [profile]);

  const handleSubmit = (e) => {
    e.preventDefault();
    dispatch(
      updateProfile({
        ...form,
        deliveryTime: Number(form.deliveryTime),
        deliveryFee: Number(form.deliveryFee),
        minOrder: Number(form.minOrder),
        cuisines: form.cuisines.split(',').map((c) => c.trim()).filter(Boolean)
      })
    );
  };

  return (
    <div>
      <h1 className="mb-8 text-3xl font-bold">Restaurant Profile</h1>
      <form onSubmit={handleSubmit} className="max-w-2xl space-y-4 rounded-2xl bg-white p-6 shadow dark:bg-slate-900">
        <Field label="Name" value={form.name} onChange={(v) => setForm({ ...form, name: v })} />
        <Field label="Description" value={form.description} onChange={(v) => setForm({ ...form, description: v })} textarea />
        <Field label="Address" value={form.address} onChange={(v) => setForm({ ...form, address: v })} />
        <Field label="Phone" value={form.phone} onChange={(v) => setForm({ ...form, phone: v })} />
        <Field label="Email" value={form.email} onChange={(v) => setForm({ ...form, email: v })} />
        <Field label="Cuisines (comma-separated)" value={form.cuisines} onChange={(v) => setForm({ ...form, cuisines: v })} />
        <div className="grid grid-cols-3 gap-4">
          <Field label="Delivery time (min)" value={form.deliveryTime} onChange={(v) => setForm({ ...form, deliveryTime: v })} type="number" />
          <Field label="Delivery fee (₹)" value={form.deliveryFee} onChange={(v) => setForm({ ...form, deliveryFee: v })} type="number" />
          <Field label="Min order (₹)" value={form.minOrder} onChange={(v) => setForm({ ...form, minOrder: v })} type="number" />
        </div>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={form.isOpen} onChange={(e) => setForm({ ...form, isOpen: e.target.checked })} />
          Restaurant is open for orders
        </label>
        <button type="submit" className="rounded-lg bg-orange-600 px-6 py-2 text-white">Save profile</button>
      </form>
    </div>
  );
}

function Field({ label, value, onChange, textarea, type = 'text' }) {
  const cls = 'mt-1 w-full rounded-lg border px-4 py-2 dark:border-slate-700 dark:bg-slate-800';
  return (
    <label className="block text-sm font-medium">
      {label}
      {textarea ? (
        <textarea value={value} onChange={(e) => onChange(e.target.value)} className={cls} rows={3} />
      ) : (
        <input type={type} value={value} onChange={(e) => onChange(e.target.value)} className={cls} />
      )}
    </label>
  );
}
