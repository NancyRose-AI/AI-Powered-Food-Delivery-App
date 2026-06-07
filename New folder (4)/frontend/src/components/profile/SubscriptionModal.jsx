import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X, Check, Crown, Calendar, RefreshCw,
  Sparkles, CheckCircle, AlertCircle, Loader2, ExternalLink
} from 'lucide-react';
import { refreshUser } from '../../features/auth/authSlice';

export default function SubscriptionModal({ onClose }) {
  const dispatch   = useDispatch();
  const navigate   = useNavigate();
  const { user }   = useSelector((s) => s.auth);
  const [toast, setToast] = useState(null);

  const showToast = (type, msg) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 4000);
  };

  // Prevent background scroll
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = 'unset'; };
  }, []);

  const sub       = user?.subscription || { plan: 'normal', status: 'active' };
  const isNormal  = sub.plan === 'normal' || !sub.plan;
  const planName  = isNormal ? 'Normal' : (sub.plan.charAt(0).toUpperCase() + sub.plan.slice(1));

  // Plan colour
  const planColor = sub.plan?.includes('pro') || sub.plan?.includes('platinum')
    ? 'text-purple-400' : sub.plan?.includes('plus') || sub.plan?.includes('gold')
    ? 'text-amber-400' : 'text-brand-400';

  const perks = isNormal
    ? ['Basic support', 'Standard delivery speed', 'Access to all menus']
    : ['Priority support', 'Exclusive discounts', 'Faster delivery', 'Premium offers', 'Early access'];

  const goToPlans = () => {
    onClose();
    navigate('/payments/subscriptions');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-4">

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`fixed top-6 left-1/2 -translate-x-1/2 z-[200] flex items-center gap-3 px-5 py-3 rounded-2xl shadow-xl border text-sm font-bold max-w-sm w-full ${
              toast.type === 'success'
                ? 'bg-green-500/20 border-green-500/40 text-green-300'
                : 'bg-red-500/20 border-red-500/40 text-red-300'
            }`}
          >
            {toast.type === 'success'
              ? <CheckCircle size={16} className="flex-shrink-0" />
              : <AlertCircle size={16} className="flex-shrink-0" />}
            {toast.msg}
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 30 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 30 }}
        className="bg-[#15181e] rounded-[2rem] w-full max-w-md max-h-[90vh] shadow-2xl border border-white/10 flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-7 pt-7 pb-4 flex-shrink-0">
          <div className="flex items-center gap-2">
            <Sparkles size={18} className="text-brand-500" />
            <h2 className="text-xl font-black text-white italic uppercase tracking-tight">My Subscription</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/10 rounded-xl text-white/60 hover:text-white transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-7 pb-7 space-y-5">

          {/* Current plan card */}
          <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-white/8 to-transparent p-6">
            <div className="absolute -top-6 -right-6 w-24 h-24 bg-brand-500/10 blur-2xl rounded-full" />

            <p className="text-[10px] font-black text-white/30 uppercase tracking-[0.25em] mb-3">
              Current Active Membership
            </p>

            <div className="flex items-end justify-between">
              <div>
                <h3 className={`text-3xl font-black italic uppercase tracking-tighter ${planColor}`}>
                  {planName}
                </h3>
                <div className="flex items-center gap-2 mt-2">
                  <span className={`text-[10px] font-black px-2.5 py-0.5 rounded-md uppercase tracking-widest ${
                    sub.status === 'active'
                      ? 'bg-green-500/15 text-green-400'
                      : 'bg-red-500/15 text-red-400'
                  }`}>
                    {sub.status || 'active'}
                  </span>
                </div>
              </div>
              {!isNormal && <Crown className="w-10 h-10 text-brand-500/20" />}
            </div>

            {/* Dates */}
            <div className="mt-5 space-y-2 pt-4 border-t border-white/5">
              {sub.startDate && (
                <div className="flex justify-between text-xs">
                  <span className="text-white/40 font-bold uppercase tracking-widest flex items-center gap-2">
                    <Calendar size={12} className="text-brand-500" /> Member Since
                  </span>
                  <span className="font-black text-white/70">
                    {new Date(sub.startDate).toLocaleDateString('en-IN')}
                  </span>
                </div>
              )}
              {sub.endDate && (
                <div className="flex justify-between text-xs">
                  <span className="text-white/40 font-bold uppercase tracking-widest flex items-center gap-2">
                    <RefreshCw size={12} className="text-brand-500" /> Renews / Expires
                  </span>
                  <span className="font-black text-white/70">
                    {new Date(sub.endDate).toLocaleDateString('en-IN')}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Perks */}
          <div>
            <p className="text-[10px] font-black text-white/30 uppercase tracking-[0.25em] px-1 mb-3">
              {isNormal ? 'Included with your account' : 'Your membership perks'}
            </p>
            <div className="space-y-2">
              {perks.map(perk => (
                <div key={perk} className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-white/5 border border-white/5">
                  <div className="w-5 h-5 rounded-full bg-brand-500/20 flex items-center justify-center flex-shrink-0">
                    <Check className="w-3 h-3 text-brand-500" />
                  </div>
                  <span className="text-xs font-bold text-white/70 uppercase tracking-wider">{perk}</span>
                </div>
              ))}
            </div>
          </div>

          {/* CTA row */}
          <button
            onClick={goToPlans}
            className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl bg-brand-600 hover:bg-brand-500 active:scale-95 text-white font-black uppercase tracking-widest text-sm transition-all shadow-[0_0_20px_rgba(249,115,22,0.2)]"
          >
            <ExternalLink size={16} />
            {isNormal ? 'Explore Premium Plans' : 'Manage / Upgrade Plan'}
          </button>

          <button
            onClick={onClose}
            className="w-full py-2 text-[10px] font-black text-white/30 uppercase tracking-widest hover:text-white/60 transition-colors"
          >
            Close
          </button>
        </div>
      </motion.div>
    </div>
  );
}
