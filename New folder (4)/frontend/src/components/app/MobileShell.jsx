import { Outlet, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import BottomNav from './BottomNav';
import LiveOrderToast from '../home/LiveOrderToast';
import { useNotifications } from '../../context/NotificationContext';

const pageVariants = {
  initial: { opacity: 0, x: 20 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -20 }
};

export default function MobileShell() {
  const location = useLocation();
  const { items } = useSelector((state) => state.cart);
  const cartCount = items.reduce((sum, it) => sum + (it.qty || it.quantity || 0), 0);
  const { toasts, dismissToast } = useNotifications();

  const hideBottomNav =
    location.pathname.startsWith('/splash') ||
    location.pathname.startsWith('/onboarding') ||
    location.pathname.startsWith('/login') ||
    location.pathname.startsWith('/register') ||
    location.pathname.startsWith('/admin');

  return (
    <div className="relative min-h-screen bg-surface selection:bg-brand-600/30">
      {/* ── Global live order toast banners ── */}
      <LiveOrderToast toasts={toasts} onDismiss={dismissToast} />

      <AnimatePresence mode="wait">
        <motion.main
          key={location.pathname}
          variants={pageVariants}
          initial="initial"
          animate="animate"
          exit="exit"
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className={`${!hideBottomNav ? 'pb-32' : ''}`}
        >
          <Outlet />
        </motion.main>
      </AnimatePresence>

      {!hideBottomNav && <BottomNav cartCount={cartCount} />}
      
      {/* Global Background Glows */}
      <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
        <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] bg-brand-600/10 blur-[120px] rounded-full" />
        <div className="absolute top-[20%] -right-[5%] w-[30%] h-[30%] bg-brand-500/5 blur-[100px] rounded-full" />
        <div className="absolute bottom-[10%] left-[20%] w-[35%] h-[35%] bg-brand-700/5 blur-[110px] rounded-full" />
      </div>
    </div>
  );
}
