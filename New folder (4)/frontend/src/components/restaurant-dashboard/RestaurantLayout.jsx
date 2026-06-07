import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useEffect } from 'react';
import { logout } from '../../features/auth/authSlice';
import { fetchProfile } from '../../features/restaurant-dashboard/dashboardSlice';
import { useRestaurantSocket } from '../../hooks/useRestaurantSocket';

const navItems = [
  { to: '/restaurant', label: 'Overview', end: true },
  { to: '/restaurant/orders', label: 'Orders' },
  { to: '/restaurant/menu', label: 'Menu' },
  { to: '/restaurant/inventory', label: 'Inventory' },
  { to: '/restaurant/profile', label: 'Profile' }
];

export default function RestaurantLayout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const profile = useSelector((state) => state.restaurantDashboard.profile);

  useEffect(() => {
    dispatch(fetchProfile());
  }, [dispatch]);

  useRestaurantSocket();

  return (
    <div className="flex min-h-screen bg-slate-100 dark:bg-slate-950">
      <aside className="relative flex w-64 shrink-0 flex-col border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="border-b border-slate-200 p-6 dark:border-slate-800">
          <h1 className="text-lg font-bold text-orange-600">FoodFlow</h1>
          <p className="mt-1 truncate text-sm text-slate-500">{profile?.name || 'Restaurant'}</p>
          <span className={`mt-2 inline-block rounded-full px-2 py-0.5 text-xs ${profile?.isOpen ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
            {profile?.isOpen ? 'Open' : 'Closed'}
          </span>
        </div>
        <nav className="flex-1 space-y-1 p-4">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `block rounded-lg px-4 py-2.5 text-sm font-medium transition ${
                  isActive ? 'bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-300' : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-slate-200 p-4 dark:border-slate-800">
          <button
            type="button"
            onClick={() => {
              dispatch(logout());
              navigate('/login');
            }}
            className="w-full rounded-lg border border-slate-300 py-2 text-sm dark:border-slate-600"
          >
            Sign out
          </button>
        </div>
      </aside>
      <main className="flex-1 overflow-auto p-8">
        <Outlet />
      </main>
    </div>
  );
}
