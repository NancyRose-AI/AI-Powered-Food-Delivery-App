import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  BarChart3, Users, ShoppingBag, IndianRupee, 
  TrendingUp, ArrowUpRight, ArrowDownRight, 
  Settings, Bell, Search, LayoutDashboard,
  UtensilsCrossed, Truck, PieChart as PieChartIcon, Crown
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, BarChart, Bar,
  PieChart, Cell, Pie
} from 'recharts';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Chip from '../../components/ui/Chip';
import { getAdminOverview } from '../../features/admin/adminSlice';
import MembershipManagement from '../../components/admin/MembershipManagement';

const COLORS = ['#dc2626', '#ef4444', '#f87171', '#fca5a5'];

const SidebarItem = ({ icon: Icon, label, active, onClick }) => (
  <motion.button
    whileHover={{ x: 5 }}
    onClick={onClick}
    className={`
      flex w-full items-center gap-4 px-6 py-4 transition-all duration-300
      ${active ? 'bg-brand-600/10 text-brand-500 border-r-4 border-brand-600' : 'text-muted hover:text-white'}
    `}
  >
    <Icon size={20} />
    <span className="text-sm font-black uppercase tracking-widest italic">{label}</span>
  </motion.button>
);

const StatCard = ({ label, value, change, trend, icon: Icon }) => (
  <Card className="p-6" hover={true}>
    <div className="flex items-start justify-between">
      <div className="grid h-12 w-12 place-items-center rounded-2xl bg-white/5 border border-white/5 text-brand-500 shadow-premium">
        <Icon size={24} />
      </div>
      <div className={`flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-black border ${
        trend === 'up' ? 'bg-green-500/10 text-green-500 border-green-500/20' : 'bg-rose-500/10 text-rose-500 border-rose-500/20'
      }`}>
        {trend === 'up' ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
        {change}%
      </div>
    </div>
    <div className="mt-6">
      <div className="text-xs font-bold text-muted uppercase tracking-widest">{label}</div>
      <div className="mt-1 text-3xl font-black text-white italic tracking-tighter uppercase">{value}</div>
    </div>
  </Card>
);

export default function AdminDashboard() {
  const dispatch = useDispatch();
  const { overview, loading } = useSelector((state) => state.admin);
  const [activeTab, setActiveTab] = useState('dashboard');

  useEffect(() => {
    dispatch(getAdminOverview());
  }, [dispatch]);

  const data = [
    { name: 'Mon', revenue: 4000, orders: 240 },
    { name: 'Tue', revenue: 3000, orders: 139 },
    { name: 'Wed', revenue: 2000, orders: 980 },
    { name: 'Thu', revenue: 2780, orders: 390 },
    { name: 'Fri', revenue: 1890, orders: 480 },
    { name: 'Sat', revenue: 2390, orders: 380 },
    { name: 'Sun', revenue: 3490, orders: 430 },
  ];

  return (
    <div className="flex min-h-screen bg-surface">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 hidden h-screen w-72 border-r border-white/5 bg-surface/80 backdrop-blur-3xl lg:block">
        <div className="flex h-20 items-center px-8">
          <span className="text-2xl font-black italic tracking-tighter text-brand-500">FOODFLOW <span className="text-white font-medium not-italic text-xs tracking-widest ml-1">ADMIN</span></span>
        </div>
        
        <div className="mt-10 space-y-2">
          <SidebarItem icon={LayoutDashboard} label="Dashboard" active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} />
          <SidebarItem icon={ShoppingBag} label="Orders" active={activeTab === 'orders'} onClick={() => setActiveTab('orders')} />
          <SidebarItem icon={UtensilsCrossed} label="Restaurants" active={activeTab === 'restaurants'} onClick={() => setActiveTab('restaurants')} />
          <SidebarItem icon={Users} label="Customers" active={activeTab === 'customers'} onClick={() => setActiveTab('customers')} />
          <SidebarItem icon={Crown} label="Memberships" active={activeTab === 'memberships'} onClick={() => setActiveTab('memberships')} />
          <SidebarItem icon={Truck} label="Deliveries" active={activeTab === 'deliveries'} onClick={() => setActiveTab('deliveries')} />
          <SidebarItem icon={PieChartIcon} label="Analytics" active={activeTab === 'analytics'} onClick={() => setActiveTab('analytics')} />
          <SidebarItem icon={Settings} label="Settings" active={activeTab === 'settings'} onClick={() => setActiveTab('settings')} />
        </div>

        <div className="absolute bottom-8 left-0 w-full px-8">
          <Card className="bg-brand-600/10 border-brand-600/20 p-6" hover={false}>
            <div className="text-xs font-black text-brand-500 uppercase tracking-widest">Support</div>
            <p className="mt-2 text-xs font-medium text-muted">Need help with the dashboard? Contact tech support.</p>
            <Button variant="primary" size="sm" className="mt-4 w-full">GET HELP</Button>
          </Card>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 lg:ml-72">
        {/* Header */}
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-white/5 bg-surface/80 px-8 backdrop-blur-2xl">
          <div className="relative w-96">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" size={18} />
            <input 
              type="text" 
              placeholder="Search reports, orders, restaurants..."
              className="w-full rounded-2xl bg-white/5 border border-white/5 px-12 py-3 text-sm font-medium text-white focus:border-brand-600/50 focus:outline-none focus:ring-4 focus:ring-brand-600/10"
            />
          </div>

          <div className="flex items-center gap-6">
            <button className="relative text-muted hover:text-white transition-colors">
              <Bell size={20} />
              <span className="absolute -right-1 -top-1 h-2 w-2 rounded-full bg-brand-600" />
            </button>
            <div className="h-8 w-px bg-white/10" />
            <div className="flex items-center gap-3">
              <div className="text-right">
                <div className="text-sm font-black text-white italic uppercase tracking-tight">Admin User</div>
                <div className="text-[10px] font-bold text-muted uppercase tracking-widest text-brand-500">Super Admin</div>
              </div>
              <div className="h-10 w-10 rounded-2xl bg-brand-600/20 grid place-items-center text-brand-500 font-black">A</div>
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        <div className="p-8">
          <AnimatePresence mode="wait">
            {activeTab === 'dashboard' && (
              <motion.div
                key="dashboard"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <div className="mb-10 flex items-end justify-between">
                  <div>
                    <h2 className="text-4xl font-black tracking-tighter text-white uppercase italic">Dashboard Overview</h2>
                    <p className="mt-1 text-sm font-bold text-muted uppercase tracking-widest">Real-time statistics for FoodFlow</p>
                  </div>
                  <div className="flex gap-3">
                    <Button variant="secondary" className="px-6 font-black uppercase tracking-widest italic">Download Report</Button>
                    <Button variant="primary" className="px-6 shadow-premium font-black uppercase tracking-widest italic">+ New Campaign</Button>
                  </div>
                </div>

                {/* Stats Grid */}
                <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
                  <StatCard label="Total Revenue" value="₹12.4M" change="12.5" trend="up" icon={IndianRupee} />
                  <StatCard label="Active Orders" value="1,432" change="8.2" trend="up" icon={ShoppingBag} />
                  <StatCard label="Total Users" value="48.2K" change="4.1" trend="down" icon={Users} />
                  <StatCard label="Live Delivery" value="156" change="14.3" trend="up" icon={Truck} />
                </div>

                {/* Charts Row */}
                <div className="mt-8 grid gap-8 lg:grid-cols-3">
                  <Card className="p-8 lg:col-span-2" hover={false}>
                    <div className="mb-8 flex items-center justify-between">
                      <h3 className="text-lg font-black text-white italic uppercase tracking-widest">Revenue Growth</h3>
                      <div className="flex gap-2">
                        <Chip active>MONTHLY</Chip>
                        <Chip>WEEKLY</Chip>
                      </div>
                    </div>
                    <div className="h-80 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={data}>
                          <defs>
                            <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#dc2626" stopOpacity={0.3}/>
                              <stop offset="95%" stopColor="#dc2626" stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                          <XAxis 
                            dataKey="name" 
                            axisLine={false} 
                            tickLine={false} 
                            tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 700 }}
                            dy={10}
                          />
                          <YAxis 
                            axisLine={false} 
                            tickLine={false} 
                            tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 700 }}
                          />
                          <Tooltip 
                            contentStyle={{ backgroundColor: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '16px' }}
                            itemStyle={{ color: '#fff', fontWeight: 700 }}
                          />
                          <Area 
                            type="monotone" 
                            dataKey="revenue" 
                            stroke="#dc2626" 
                            strokeWidth={4}
                            fillOpacity={1} 
                            fill="url(#colorRev)" 
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </Card>

                  <Card className="p-8" hover={false}>
                    <h3 className="text-lg font-black text-white italic uppercase tracking-widest mb-8">Popular Cuisines</h3>
                    <div className="h-80 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={[
                              { name: 'Indian', value: 400 },
                              { name: 'Chinese', value: 300 },
                              { name: 'Pizza', value: 200 },
                              { name: 'Other', value: 100 },
                            ]}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={100}
                            paddingAngle={8}
                            dataKey="value"
                          >
                            {COLORS.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="mt-4 space-y-3">
                      {['Indian', 'Chinese', 'Pizza', 'Other'].map((c, i) => (
                        <div key={c} className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className="h-2 w-2 rounded-full" style={{ backgroundColor: COLORS[i] }} />
                            <span className="text-xs font-bold text-muted uppercase">{c}</span>
                          </div>
                          <span className="text-xs font-black text-white">{(40 - i * 10)}%</span>
                        </div>
                      ))}
                    </div>
                  </Card>
                </div>

                {/* Recent Orders Table */}
                <Card className="mt-8 p-0 overflow-hidden" hover={false}>
                  <div className="p-8 border-b border-white/5 flex items-center justify-between">
                    <h3 className="text-lg font-black text-white italic uppercase tracking-widest">Recent Orders</h3>
                    <Button variant="ghost" className="text-brand-500 font-black">VIEW ALL</Button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead className="bg-white/5 text-[10px] font-black text-muted uppercase tracking-[0.2em]">
                        <tr>
                          <th className="px-8 py-4">Order ID</th>
                          <th className="px-8 py-4">Customer</th>
                          <th className="px-8 py-4">Restaurant</th>
                          <th className="px-8 py-4">Amount</th>
                          <th className="px-8 py-4">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {[1, 2, 3, 4, 5].map((i) => (
                          <tr key={i} className="hover:bg-white/5 transition-colors group">
                            <td className="px-8 py-5 text-sm font-black text-white italic">#ORD-{1024 + i}</td>
                            <td className="px-8 py-5">
                              <div className="flex items-center gap-3">
                                <div className="h-8 w-8 rounded-xl bg-white/5 grid place-items-center text-[10px] font-black text-white">U</div>
                                <span className="text-sm font-bold text-white">User {i}</span>
                              </div>
                            </td>
                            <td className="px-8 py-5 text-sm font-bold text-muted">The Burger House</td>
                            <td className="px-8 py-5 text-sm font-black text-white">₹{(450 + i * 120)}</td>
                            <td className="px-8 py-5">
                              <span className="rounded-full bg-green-500/10 px-3 py-1 text-[10px] font-black text-green-500 border border-green-500/20 uppercase tracking-widest">
                                Completed
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </Card>
              </motion.div>
            )}

            {activeTab === 'memberships' && (
              <motion.div
                key="memberships"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <div className="mb-10">
                  <h2 className="text-4xl font-black tracking-tighter text-white uppercase italic">Membership Management</h2>
                  <p className="mt-1 text-sm font-bold text-muted uppercase tracking-widest">Monitor and manage premium subscriptions</p>
                </div>
                <MembershipManagement />
              </motion.div>
            )}

            {activeTab !== 'dashboard' && activeTab !== 'memberships' && (
              <motion.div
                key="other"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex h-[60vh] flex-col items-center justify-center text-center"
              >
                <div className="mb-4 h-20 w-20 rounded-3xl bg-white/5 border border-white/5 grid place-items-center text-brand-500">
                  <Settings size={40} />
                </div>
                <h3 className="text-2xl font-black text-white italic uppercase tracking-tighter">Under Construction</h3>
                <p className="mt-2 text-sm font-bold text-muted uppercase tracking-widest">This module is coming soon</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
