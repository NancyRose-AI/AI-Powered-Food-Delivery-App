import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Check, Star, Shield, Zap, Crown, Gem,
  ArrowLeft, Loader2, Sparkles, CheckCircle, AlertCircle, X
} from 'lucide-react';
import {
  fetchSubscriptionPlans,
  createSubscription,
  verifySubscription
} from '../../features/payments/paymentSlice';
import { refreshUser } from '../../features/auth/authSlice';
import { loadRazorpay } from '../../utils/loadRazorpay';

// ── Plan theming ───────────────────────────────────────────────────────────────
const getPlanTheme = (name = '') => {
  const n = name.toLowerCase();
  if (n.includes('pro') || n.includes('platinum'))
    return { gradient: 'from-purple-600 to-indigo-700', ring: 'border-purple-500/40', glow: 'shadow-purple-500/20', badge: 'text-purple-400', icon: Gem };
  if (n.includes('plus') || n.includes('gold'))
    return { gradient: 'from-amber-500 to-orange-600', ring: 'border-amber-500/40', glow: 'shadow-amber-500/20', badge: 'text-amber-400', icon: Crown };
  if (n.includes('silver'))
    return { gradient: 'from-slate-400 to-slate-600', ring: 'border-slate-500/40', glow: 'shadow-slate-500/20', badge: 'text-slate-300', icon: Shield };
  return { gradient: 'from-brand-500 to-orange-600', ring: 'border-brand-500/40', glow: 'shadow-brand-500/20', badge: 'text-brand-400', icon: Star };
};

// ── Toast component ───────────────────────────────────────────────────────────
function Toast({ toast, onClose }) {
  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          initial={{ opacity: 0, y: -20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -20, scale: 0.95 }}
          className={`fixed top-6 left-1/2 -translate-x-1/2 z-[200] flex items-center gap-3 px-5 py-4 rounded-2xl shadow-2xl border max-w-sm w-[90vw] ${
            toast.type === 'success'
              ? 'bg-green-500/20 border-green-500/40 text-green-300'
              : 'bg-red-500/20 border-red-500/40 text-red-300'
          }`}
        >
          {toast.type === 'success'
            ? <CheckCircle size={18} className="flex-shrink-0" />
            : <AlertCircle size={18} className="flex-shrink-0" />}
          <span className="text-sm font-bold flex-1">{toast.msg}</span>
          <button onClick={onClose} className="opacity-60 hover:opacity-100">
            <X size={16} />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default function SubscriptionsPage() {
  const dispatch  = useDispatch();
  const navigate  = useNavigate();
  const { plans } = useSelector((s) => s.payments);
  const { user }  = useSelector((s) => s.auth);

  const [loadingPlanId, setLoadingPlanId] = useState(null); // which plan button is spinning
  const [toast, setToast] = useState(null);

  const showToast = (type, msg, ms = 5000) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), ms);
  };

  useEffect(() => {
    dispatch(fetchSubscriptionPlans());
    dispatch(refreshUser());
    // Pre-load Razorpay SDK silently so checkout opens instantly
    loadRazorpay().catch(() => {});
  }, [dispatch]);

  const currentPlanName = user?.subscription?.plan || 'normal';
  const currentStatus   = user?.subscription?.status || 'active';

  const handleSubscribe = async (plan) => {
    const planLower = plan.name.toLowerCase();
    if (planLower === currentPlanName && currentStatus === 'active') return;

    setLoadingPlanId(plan._id);
    try {
      // 1. Create Razorpay order (or auto-activate free plan)
      const result = await dispatch(createSubscription(plan._id)).unwrap();

      // If no razorpay order (free plan), done
      if (!result?.razorpayOrder) {
        showToast('success', result?.message || `${plan.name} activated!`);
        dispatch(refreshUser());
        setLoadingPlanId(null);
        return;
      }

      const { razorpayOrder, keyId } = result;

      // 2. Ensure SDK is loaded
      const sdkReady = window.Razorpay
        ? true
        : await loadRazorpay();

      if (!sdkReady) {
        showToast('error', 'Payment gateway failed to load. Please check your internet.');
        setLoadingPlanId(null);
        return;
      }

      // 3. Open Razorpay checkout
      const options = {
        key: keyId || import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency || 'INR',
        name: 'FoodFlow',
        description: `${plan.name} Membership`,
        order_id: razorpayOrder.id,
        handler: async (response) => {
          try {
            await dispatch(verifySubscription({
              razorpayPaymentId: response.razorpay_payment_id,
              razorpayOrderId:   response.razorpay_order_id,
              razorpaySignature: response.razorpay_signature,
            })).unwrap();
            dispatch(refreshUser());
            showToast('success', `🎉 Welcome to ${plan.name}! Your membership is now active.`);
          } catch (verifyErr) {
            showToast('error', verifyErr?.message || 'Payment verification failed. Contact support.');
          } finally {
            setLoadingPlanId(null);
          }
        },
        prefill: {
          name:    user?.name  || '',
          email:   user?.email || '',
          contact: user?.phone || '',
        },
        theme: { color: '#f97316' },
        modal: {
          ondismiss: () => setLoadingPlanId(null),
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', (resp) => {
        showToast('error', `Payment failed: ${resp.error?.description || 'Unknown error'}`);
        setLoadingPlanId(null);
      });
      rzp.open();

    } catch (err) {
      const msg = err?.message || err?.data?.message || 'Could not process upgrade. Try again.';
      showToast('error', msg);
      setLoadingPlanId(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#0f1115] text-white pb-24 relative overflow-hidden selection:bg-brand-500/30">
      {/* Background glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-brand-600/20 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-purple-600/10 blur-[120px] pointer-events-none" />

      {/* Toast */}
      <Toast toast={toast} onClose={() => setToast(null)} />

      {/* Top Nav */}
      <nav className="relative z-10 px-6 py-6 max-w-7xl mx-auto flex items-center justify-between">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center justify-center w-10 h-10 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-white" />
        </button>
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-brand-500" />
          <span className="font-black tracking-widest uppercase text-sm">FoodFlow Premium</span>
        </div>
        <div className="w-10 h-10" />
      </nav>

      <main className="relative z-10 max-w-5xl mx-auto px-5 mt-6">

        {/* Header */}
        <div className="text-center mb-14">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-5xl md:text-6xl font-black italic tracking-tighter uppercase mb-5 leading-none"
          >
            Elevate Your<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-400 to-amber-500">
              Dining Experience
            </span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-white/50 text-base max-w-xl mx-auto font-medium leading-relaxed"
          >
            Unlock free deliveries, exclusive discounts, and priority support.
          </motion.p>
        </div>

        {/* Current Plan Banner */}
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.15 }}
          className="max-w-xl mx-auto mb-14 p-[1px] rounded-3xl bg-gradient-to-r from-brand-500/50 via-purple-500/30 to-brand-500/50"
        >
          <div className="bg-[#15181e] rounded-3xl p-6 flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-brand-500/20 border border-brand-500/20 flex items-center justify-center">
                <Crown className="w-6 h-6 text-brand-500" />
              </div>
              <div>
                <p className="text-[10px] font-black text-white/30 tracking-[0.2em] uppercase">Active Plan</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <h2 className="text-lg font-black uppercase italic text-white capitalize">{currentPlanName}</h2>
                  <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-widest border ${
                    currentStatus === 'active'
                      ? 'bg-green-500/10 text-green-400 border-green-500/20'
                      : 'bg-red-500/10 text-red-400 border-red-500/20'
                  }`}>
                    {currentStatus}
                  </span>
                </div>
                {user?.subscription?.endDate && (
                  <p className="text-xs text-white/30 mt-1 font-medium">
                    Valid until <span className="text-white/60 font-bold">{new Date(user.subscription.endDate).toLocaleDateString('en-IN')}</span>
                  </p>
                )}
              </div>
            </div>
            {currentPlanName === 'normal' && (
              <button
                onClick={() => document.getElementById('plans-section')?.scrollIntoView({ behavior: 'smooth' })}
                className="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs font-black uppercase tracking-widest transition-all"
              >
                Upgrade
              </button>
            )}
          </div>
        </motion.div>

        {/* Benefits grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-14">
          {[
            { icon: Zap,    title: 'Free Delivery',   desc: 'On eligible orders' },
            { icon: Star,   title: 'Exclusive Offers', desc: 'Members-only deals' },
            { icon: Shield, title: 'Priority Support', desc: 'Skip the queue' },
            { icon: Gem,    title: 'Cashback',         desc: 'Earn on every order' },
          ].map((b, i) => (
            <motion.div
              key={b.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + i * 0.06 }}
              className="p-5 rounded-3xl bg-white/[0.02] border border-white/[0.05] hover:bg-white/[0.04] transition-colors"
            >
              <b.icon className="w-7 h-7 text-brand-500 mb-3" />
              <h3 className="font-black text-white text-sm mb-1">{b.title}</h3>
              <p className="text-[11px] text-white/40">{b.desc}</p>
            </motion.div>
          ))}
        </div>

        {/* Pricing Cards */}
        <div id="plans-section" className="grid md:grid-cols-2 gap-6 max-w-3xl mx-auto">
          {plans.map((plan, idx) => {
            const theme    = getPlanTheme(plan.name);
            const Icon     = theme.icon;
            const isCurrent = plan.name.toLowerCase() === currentPlanName && currentStatus === 'active';
            const isLoading = loadingPlanId === plan._id;

            return (
              <motion.div
                key={plan._id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 + idx * 0.1 }}
                className="relative group"
              >
                <div className={`
                  relative flex flex-col h-full rounded-[2rem] p-7 border transition-all duration-500
                  ${isCurrent
                    ? `bg-white/10 ${theme.ring} shadow-2xl ${theme.glow}`
                    : 'bg-white/[0.03] border-white/10 hover:bg-white/[0.06] hover:border-white/20'}
                `}>

                  {isCurrent && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                      <span className="bg-green-500 text-white text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-full">
                        Active
                      </span>
                    </div>
                  )}

                  {/* Plan header */}
                  <div className="mb-6">
                    <div className={`w-13 h-13 w-12 h-12 rounded-2xl bg-gradient-to-br ${theme.gradient} flex items-center justify-center mb-5 shadow-lg`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <h3 className="text-xl font-black uppercase italic tracking-tight mb-1">{plan.name}</h3>
                    <p className="text-sm text-white/40 leading-snug">{plan.description}</p>
                  </div>

                  {/* Price */}
                  <div className="mb-6 flex items-end gap-1">
                    <span className="text-4xl font-black tracking-tighter">₹{plan.amount}</span>
                    <span className="text-sm text-white/40 font-medium mb-1">
                      /{plan.interval === 'yearly' ? 'year' : 'month'}
                    </span>
                  </div>

                  {/* Benefits */}
                  <ul className="space-y-3 mb-8 flex-1">
                    {plan.benefits?.map((b, i) => (
                      <li key={i} className="flex items-center gap-3">
                        <div className="w-5 h-5 rounded-full bg-brand-500/20 flex items-center justify-center flex-shrink-0">
                          <Check className="w-3 h-3 text-brand-400" />
                        </div>
                        <span className="text-sm text-white/70 font-medium">{b}</span>
                      </li>
                    ))}
                  </ul>

                  {/* CTA */}
                  <button
                    id={`subscribe-${plan._id}`}
                    disabled={isLoading || isCurrent}
                    onClick={() => handleSubscribe(plan)}
                    className={`
                      w-full py-4 rounded-2xl font-black uppercase tracking-widest text-xs transition-all duration-300
                      flex items-center justify-center gap-2
                      ${isCurrent
                        ? 'bg-white/10 text-white/40 cursor-not-allowed border border-white/10'
                        : `bg-gradient-to-r ${theme.gradient} text-white hover:opacity-90 active:scale-95 shadow-lg`
                      }
                    `}
                  >
                    {isLoading
                      ? <><Loader2 className="w-4 h-4 animate-spin" /> Processing…</>
                      : isCurrent
                        ? 'Current Plan ✓'
                        : `Get ${plan.name}`
                    }
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="mt-16 text-center pb-8">
          <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/5 border border-white/5 text-xs text-white/30 font-medium">
            <Shield className="w-4 h-4 text-brand-500" />
            Payments secured by Razorpay. Cancel anytime.
          </div>
        </div>
      </main>
    </div>
  );
}
