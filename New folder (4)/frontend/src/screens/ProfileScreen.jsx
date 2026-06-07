import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { apiClient } from '../services/api';
import { connectSocket, SOCKET_EVENTS } from '../services/socket';
import { 
  LogOut, MapPin, CreditCard, HelpCircle, 
  ChevronRight, Wallet, Zap, Settings, Crown
} from 'lucide-react';
import TopBar from '../components/ui/TopBar';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import SubscriptionModal from '../components/profile/SubscriptionModal';
import { logout } from '../features/auth/authSlice';
import { calculatePoints } from '../utils/points';
import FoodBackground from '../components/ui/FoodBackground';

export default function ProfileScreen() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const [showSubscription, setShowSubscription] = useState(false);
  const [stats, setStats] = useState({ total: 0, delivered: 0, cancelled: 0 });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data } = await apiClient.get('/user/orders/stats');
        setStats(data.data);
      } catch (error) {
        console.error('Failed to fetch order stats', error);
      }
    };
    
    fetchStats();

    // Listen for real-time status updates to refresh the profile orders count automatically
    const userId = user?.id || user?._id;
    if (userId) {
      const socket = connectSocket(userId);
      if (socket) {
        socket.on(SOCKET_EVENTS.ORDER_STATUS, fetchStats);
        socket.on(SOCKET_EVENTS.NOTIFICATION, fetchStats);
        return () => {
          socket.off(SOCKET_EVENTS.ORDER_STATUS, fetchStats);
          socket.off(SOCKET_EVENTS.NOTIFICATION, fetchStats);
        };
      }
    }
  }, [user]);

  const menuItems = [
    { icon: MapPin, label: 'Saved Addresses', sub: 'Home, Office & more', color: 'text-blue-500', onClick: () => navigate('/addresses') },
    { icon: Wallet, label: 'FoodFlow Wallet', sub: 'Manage your balance', color: 'text-green-500', onClick: () => navigate('/wallet') },
    { icon: Crown, label: 'My Subscription', sub: 'Manage your plan', color: 'text-brand-500', onClick: () => setShowSubscription(true) },
    { icon: CreditCard, label: 'Payment History', sub: 'View transactions', color: 'text-amber-500', onClick: () => navigate('/payment-history') },
    { icon: HelpCircle, label: 'Help & Support', sub: '24/7 Priority Chat', color: 'text-purple-500', onClick: () => navigate('/help-support') },
    // { icon: Settings, label: 'Preferences', sub: 'Dark mode, Notifications', color: 'text-muted', onClick: () => navigate('/preferences') }
  ];

  const name = user?.name || 'Guest';
  const email = user?.email || '';

  return (
    <div className="min-h-screen bg-surface">
      <FoodBackground />
      <TopBar title="MY PROFILE" backTo="/" />
      {showSubscription && <SubscriptionModal onClose={() => setShowSubscription(false)} />}
      
      <div className="mx-auto max-w-3xl px-6 py-24 sm:px-8">
        {/* Profile Header */}
        <Card className="relative overflow-hidden p-8" hover={false}>
          <div className="absolute top-0 right-0 h-32 w-32 bg-brand-600/10 blur-3xl rounded-full" />
          
          <div className="flex flex-col items-center gap-6 sm:flex-row">
            <div className="relative">
              <div className="h-24 w-24 rounded-4xl bg-brand-600/20 border-2 border-brand-600/30 p-1">
                <img 
                  src={user?.profileImage || "https://via.placeholder.com/150"} 
                  alt="Profile" 
                  className="h-full w-full rounded-[1.75rem] object-cover"
                />
              </div>
            </div>

            <div className="flex-1 text-center sm:text-left">
              <h2 className="text-3xl font-black text-white italic uppercase tracking-tighter leading-none">{name}</h2>
              <p className="mt-2 text-sm font-bold text-muted uppercase tracking-widest">{email}</p>
              <div className="mt-4 flex flex-wrap justify-center gap-3 sm:justify-start">
                <span className={`rounded-full bg-white/5 px-3 py-1 text-[10px] font-black border border-white/5 uppercase tracking-widest ${
                  user?.subscription?.plan === 'platinum' ? 'text-purple-500' : 
                  user?.subscription?.plan === 'gold' ? 'text-amber-500' :
                  user?.subscription?.plan === 'silver' ? 'text-slate-400' : 'text-brand-500'
                }`}>
                  {user?.subscription?.plan || 'Normal'} Member
                </span>
              </div>
            </div>

            <Button variant="secondary" size="sm" className="px-6 rounded-2xl border-white/5" onClick={() => navigate('/edit-profile')}>EDIT</Button>
          </div>
        </Card>

        {/* Stats Row */}
        <div className="mt-6 grid grid-cols-2 gap-4">
          {[
            { label: 'Orders', val: stats.total,               color: 'text-brand-400' },
            { label: 'Points', val: calculatePoints(stats.total), color: 'text-amber-400' },
          ].map((s) => (
            <Card key={s.label} className="p-4 text-center" hover={true}>
              <div className={`text-xl font-black italic ${s.color}`}>{s.val}</div>
              <div className="text-[10px] font-black text-muted uppercase tracking-widest mt-1">{s.label}</div>
            </Card>
          ))}
        </div>

        {/* Menu Items */}
        <div className="mt-8 space-y-4">
          <h3 className="ml-4 text-[10px] font-black text-muted uppercase tracking-[0.3em] mb-4 italic">Account Settings</h3>
          {menuItems.map((it, i) => (
            <motion.div
              key={it.label}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <Card className="p-1" hover={true}>
                <button type="button" onClick={it.onClick} className="flex w-full items-center gap-5 p-4 text-left group">
                  <div className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white/5 border border-white/5 transition-all group-hover:scale-110 ${it.color}`}>
                    <it.icon size={22} />
                  </div>
                  <div className="flex-1">
                    <div className="text-sm font-black text-white italic uppercase tracking-tight">{it.label}</div>
                    <div className="mt-0.5 text-xs font-medium text-muted">{it.sub}</div>
                  </div>
                  <ChevronRight size={18} className="text-muted group-hover:text-brand-500 transition-colors" />
                </button>
              </Card>
            </motion.div>
          ))}
        </div>

        <div className="mt-12 mb-20">
          <Button 
            variant="ghost" 
            className="w-full py-5 text-rose-500 hover:bg-rose-500/10 rounded-3xl font-black uppercase tracking-[0.2em] border border-rose-500/10"
            onClick={() => dispatch(logout())}
          >
            <LogOut size={20} className="mr-3" /> SIGN OUT
          </Button>
          <p className="mt-8 text-center text-[10px] font-bold text-muted uppercase tracking-widest opacity-30">
            FoodFlow Version 4.2.0-PREMIUM <br />
            Crafted with passion in Chennai
          </p>
        </div>
      </div>
    </div>
  );
}
