import { Bell, Package, Megaphone, Info, X, CheckCircle2, Bike, ChefHat } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useNotifications } from '../../context/NotificationContext';

// ── Icon per notification type ─────────────────────────────────────────────
const typeIcon = (type, status) => {
  if (type === 'order_status') {
    if (status === 'out_for_delivery') return <Bike size={14} className="text-green-400" />;
    if (status === 'preparing')        return <ChefHat size={14} className="text-orange-400" />;
    return <Package size={14} className="text-blue-400" />;
  }
  if (type === 'promo')  return <Megaphone size={14} className="text-yellow-400" />;
  return <Info size={14} className="text-white/50" />;
};

const typeColor = (type) => {
  if (type === 'order_status') return 'border-l-green-500 bg-green-500/5';
  if (type === 'promo')        return 'border-l-yellow-500 bg-yellow-500/5';
  return 'border-l-white/20 bg-white/3';
};

function timeAgo(iso) {
  const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (diff < 60)   return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

const NotificationBell = () => {
  const [isOpen, setIsOpen] = useState(false);
  const panelRef = useRef(null);
  const navigate = useNavigate();
  const { notifications, clearNotifications, dismissNotification } = useNotifications();

  const unread = notifications.filter(n => !n.read).length;

  // Close on outside click
  useEffect(() => {
    const handler = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target)) setIsOpen(false);
    };
    if (isOpen) document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [isOpen]);

  const handleNotifClick = (n) => {
    if (n.type === 'order_status' && n.data?.orderId) {
      setIsOpen(false);
      navigate(`/track/${n.data.orderId}`);
    }
  };

  return (
    <div className="relative" ref={panelRef}>
      {/* Bell button */}
      <button
        id="notification-bell-btn"
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 rounded-full bg-white/5 hover:bg-white/10 transition-colors"
      >
        <Bell size={20} className="text-white" />
        {unread > 0 && (
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute -top-1 -right-1 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-brand-600 px-1 text-[9px] font-black text-white shadow-lg"
          >
            {unread > 9 ? '9+' : unread}
          </motion.span>
        )}
      </button>

      {/* Notification panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.95 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className="absolute right-0 top-12 w-80 z-50 rounded-3xl border border-white/10 bg-[#1a1d24]/95 backdrop-blur-xl shadow-[0_20px_60px_rgba(0,0,0,0.7)] overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/8">
              <div className="flex items-center gap-2">
                <Bell size={14} className="text-brand-400" />
                <h4 className="text-sm font-black text-white uppercase tracking-wide">Notifications</h4>
                {unread > 0 && (
                  <span className="text-[10px] font-black text-brand-400 bg-brand-500/20 rounded-full px-2 py-0.5">
                    {unread} new
                  </span>
                )}
              </div>
              {notifications.length > 0 && (
                <button
                  onClick={clearNotifications}
                  className="text-[10px] text-white/40 hover:text-white/70 font-semibold uppercase tracking-wider transition-colors"
                >
                  Clear all
                </button>
              )}
            </div>

            {/* List */}
            <div className="max-h-80 overflow-y-auto divide-y divide-white/5 scrollbar-thin">
              {notifications.length === 0 ? (
                <div className="px-4 py-8 text-center">
                  <Bell size={28} className="text-white/15 mx-auto mb-2" />
                  <p className="text-xs text-white/30 font-semibold">All caught up!</p>
                </div>
              ) : (
                notifications.slice(0, 20).map((n) => (
                  <div
                    key={n.id}
                    onClick={() => handleNotifClick(n)}
                    className={`relative flex items-start gap-3 px-4 py-3 border-l-2 transition-colors
                      ${typeColor(n.type)}
                      ${n.type === 'order_status' ? 'cursor-pointer hover:bg-white/5' : ''}
                      ${!n.read ? 'opacity-100' : 'opacity-60'}
                    `}
                  >
                    {/* Type icon */}
                    <div className="flex-shrink-0 w-7 h-7 rounded-lg bg-white/5 flex items-center justify-center mt-0.5">
                      {typeIcon(n.type, n.data?.status)}
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-black text-white truncate">{n.title}</p>
                      <p className="text-[11px] text-white/50 font-medium mt-0.5 leading-snug line-clamp-2">
                        {n.message}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-[9px] text-white/25 font-semibold">
                          {timeAgo(n.timestamp)}
                        </span>
                        {n.type === 'order_status' && n.data?.orderId && (
                          <span className="text-[9px] font-black text-brand-400 uppercase tracking-widest">
                            Tap to track →
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Dismiss */}
                    <button
                      onClick={(e) => { e.stopPropagation(); dismissNotification(n.id); }}
                      className="flex-shrink-0 p-1 rounded-full text-white/20 hover:text-white/50 hover:bg-white/10 transition-all"
                    >
                      <X size={11} />
                    </button>
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            {notifications.length > 0 && (
              <div className="px-4 py-2.5 border-t border-white/8 text-center">
                <p className="text-[10px] text-white/25 font-semibold">
                  {notifications.length} notification{notifications.length !== 1 ? 's' : ''}
                </p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default NotificationBell;
