import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { X, Package, ChefHat, Bike, CheckCircle2, Clock } from 'lucide-react';

// ── Status display config ──────────────────────────────────────────────────
const STATUS_CONFIG = {
  pending:          { emoji: '⏳', label: 'Order Placed',       color: '#f59e0b', Icon: Clock },
  confirmed:        { emoji: '✅', label: 'Order Confirmed',     color: '#22c55e', Icon: CheckCircle2 },
  preparing:        { emoji: '👨‍🍳', label: 'Chef is Cooking',   color: '#f97316', Icon: ChefHat },
  ready:            { emoji: '📦', label: 'Ready for Pickup',   color: '#3b82f6', Icon: Package },
  out_for_delivery: { emoji: '🚴', label: 'Out for Delivery',   color: '#22c55e', Icon: Bike },
  arrived:          { emoji: '🎉', label: 'Rider Arrived!',     color: '#a855f7', Icon: CheckCircle2 },
  delivered:        { emoji: '🎉', label: 'Order Delivered!',   color: '#22c55e', Icon: CheckCircle2 },
  cancelled:        { emoji: '❌', label: 'Order Cancelled',    color: '#ef4444', Icon: X },
};

// ── Single toast card ──────────────────────────────────────────────────────
function ToastCard({ toast, onDismiss }) {
  const navigate = useNavigate();
  const cfg = STATUS_CONFIG[toast.status] || STATUS_CONFIG.confirmed;
  const Icon = cfg.Icon;

  const handleTrack = () => {
    onDismiss(toast.id);
    navigate(`/track/${toast.orderId}`);
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: -60, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -40, scale: 0.9 }}
      transition={{ type: 'spring', stiffness: 320, damping: 28 }}
      className="relative flex items-start gap-3 rounded-2xl border border-white/10 bg-[#1a1d24]/95 backdrop-blur-xl p-4 shadow-[0_8px_40px_rgba(0,0,0,0.6)] pr-10"
      style={{ borderLeft: `3px solid ${cfg.color}` }}
    >
      {/* Icon pulse */}
      <div
        className="flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center text-lg"
        style={{ background: `${cfg.color}20` }}
      >
        <span>{cfg.emoji}</span>
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-[11px] font-black uppercase tracking-widest mb-0.5" style={{ color: cfg.color }}>
          {cfg.label}
        </p>
        <p className="text-white text-sm font-semibold leading-snug truncate">
          {toast.message}
        </p>
        {toast.orderId && (
          <button
            onClick={handleTrack}
            className="mt-2 text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full border transition-all active:scale-95"
            style={{ color: cfg.color, borderColor: `${cfg.color}40`, background: `${cfg.color}15` }}
          >
            Track Order →
          </button>
        )}
      </div>

      {/* Dismiss */}
      <button
        onClick={() => onDismiss(toast.id)}
        className="absolute top-3 right-3 p-1 rounded-full text-white/30 hover:text-white/70 hover:bg-white/10 transition-all"
      >
        <X size={12} />
      </button>

      {/* Auto-dismiss progress bar */}
      <motion.div
        className="absolute bottom-0 left-0 h-0.5 rounded-b-2xl"
        style={{ background: cfg.color, transformOrigin: 'left' }}
        initial={{ scaleX: 1 }}
        animate={{ scaleX: 0 }}
        transition={{ duration: toast.duration / 1000, ease: 'linear' }}
      />
    </motion.div>
  );
}

// ── Main toast container — mounted globally in MobileShell ─────────────────
export default function LiveOrderToast({ toasts, onDismiss }) {
  return (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[9999] w-full max-w-sm px-4 space-y-2 pointer-events-none">
      <AnimatePresence mode="sync">
        {toasts.map((t) => (
          <div key={t.id} className="pointer-events-auto">
            <ToastCard toast={t} onDismiss={onDismiss} />
          </div>
        ))}
      </AnimatePresence>
    </div>
  );
}
