import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Wallet, Plus, ArrowUpRight, ArrowDownLeft, Clock,
  X, CheckCircle, AlertCircle, RefreshCw, Shield, Zap
} from 'lucide-react';
import TopBar from '../../components/ui/TopBar';
import { apiClient } from '../../services/api';
import { loadRazorpay } from '../../utils/loadRazorpay';

const QUICK_AMOUNTS = [100, 500, 1000, 2000];

export default function WalletPage() {
  const [balance,      setBalance]      = useState(0);
  const [transactions, setTransactions] = useState([]);
  const [amount,       setAmount]       = useState('');
  const [showModal,    setShowModal]    = useState(false);
  const [loading,      setLoading]      = useState(true);
  const [paying,       setPaying]       = useState(false);
  const [toast,        setToast]        = useState(null); // { type: 'success'|'error', msg }

  // ── Helpers ──────────────────────────────────────────────────────────────
  const showToast = (type, msg) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 4000);
  };

  const fetchWalletData = useCallback(async () => {
    setLoading(true);
    try {
      const [balRes, txRes] = await Promise.all([
        apiClient.get('/wallet/balance'),
        apiClient.get('/wallet/transactions'),
      ]);
      setBalance(balRes.data.balance ?? 0);
      setTransactions(txRes.data.transactions ?? []);
    } catch (err) {
      showToast('error', err?.response?.data?.message || 'Failed to load wallet data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchWalletData(); }, [fetchWalletData]);

  // ── Razorpay Payment Flow ─────────────────────────────────────────────────
  const handleAddMoney = async () => {
    const amt = parseInt(amount);
    if (!amt || amt < 1) { showToast('error', 'Please enter a valid amount (min ₹1)'); return; }

    setPaying(true);
    try {
      // Load Razorpay SDK
      const sdkLoaded = await loadRazorpay();
      if (!sdkLoaded) { showToast('error', 'Razorpay SDK failed to load. Check internet connection.'); return; }

      // Create Razorpay order on backend
      const { data } = await apiClient.post('/wallet/create-order', { amount: amt });
      const { order, key } = data;

      if (!key || !order) throw new Error('Invalid response from server.');

      // Open Razorpay checkout
      const options = {
        key,
        amount: order.amount,
        currency: 'INR',
        name: 'FoodFlow',
        description: `Wallet Top-up ₹${amt}`,
        image: 'https://cdn-icons-png.flaticon.com/512/3448/3448653.png',
        order_id: order.id,
        handler: async (response) => {
          try {
            const verifyRes = await apiClient.post('/wallet/verify-payment', {
              razorpay_order_id:  response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature:  response.razorpay_signature,
              amount: amt,
            });
            setBalance(verifyRes.data.balance ?? balance + amt);
            showToast('success', `₹${amt} added to your wallet successfully! 🎉`);
            setShowModal(false);
            setAmount('');
            fetchWalletData(); // refresh transactions
          } catch (err) {
            showToast('error', err?.response?.data?.message || 'Payment verification failed.');
          }
        },
        prefill: {},
        theme: { color: '#f97316' },
        modal: {
          ondismiss: () => setPaying(false),
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', (resp) => {
        showToast('error', `Payment failed: ${resp.error?.description || 'Unknown error'}`);
        setPaying(false);
      });
      rzp.open();
    } catch (err) {
      showToast('error', err?.response?.data?.message || 'Could not initiate payment.');
    } finally {
      setPaying(false);
    }
  };

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-[#0f1115] text-white pb-28 relative overflow-hidden">
      {/* Background glows */}
      <div className="absolute -top-20 -left-20 w-80 h-80 rounded-full bg-brand-600/10 blur-[100px] pointer-events-none" />
      <div className="absolute -bottom-20 -right-20 w-60 h-60 rounded-full bg-green-600/8 blur-[80px] pointer-events-none" />

      <TopBar title="FOODFLOW WALLET" backTo="/profile" />

      {/* ── Toast ── */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`fixed top-20 left-1/2 -translate-x-1/2 z-[100] flex items-center gap-3 px-5 py-3 rounded-2xl shadow-xl border text-sm font-bold max-w-sm w-full mx-4 ${
              toast.type === 'success'
                ? 'bg-green-500/20 border-green-500/40 text-green-300'
                : 'bg-red-500/20 border-red-500/40 text-red-300'
            }`}
          >
            {toast.type === 'success'
              ? <CheckCircle size={18} className="flex-shrink-0" />
              : <AlertCircle size={18} className="flex-shrink-0" />}
            <span>{toast.msg}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="pt-24 px-5 max-w-lg mx-auto space-y-6 relative z-10">

        {/* ── Balance Card ── */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="relative overflow-hidden rounded-3xl border border-green-500/20 bg-gradient-to-br from-green-500/15 via-[#15181e] to-[#0f1115] p-7 shadow-[0_0_60px_rgba(34,197,94,0.1)]">
            <div className="absolute -top-6 -right-6 w-32 h-32 bg-green-500/15 blur-3xl rounded-full" />
            <div className="absolute -bottom-6 -left-6 w-24 h-24 bg-brand-500/10 blur-3xl rounded-full" />

            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-xl bg-green-500/20 flex items-center justify-center">
                  <Wallet size={16} className="text-green-400" />
                </div>
                <span className="text-[10px] font-black text-green-400/80 uppercase tracking-[0.3em]">Current Balance</span>
              </div>

              {loading ? (
                <div className="h-14 w-40 bg-white/10 animate-pulse rounded-xl mb-2" />
              ) : (
                <motion.p
                  key={balance}
                  initial={{ scale: 1.05, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="text-5xl font-black text-white tracking-tighter mb-1"
                >
                  ₹{balance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </motion.p>
              )}

              <p className="text-xs text-white/30 font-bold uppercase tracking-widest mb-6">
                Available for FoodFlow orders
              </p>

              <div className="flex gap-3">
                <button
                  onClick={() => setShowModal(true)}
                  className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-green-600 hover:bg-green-500 active:scale-95 text-white font-black text-xs uppercase tracking-widest transition-all shadow-[0_0_20px_rgba(34,197,94,0.3)]"
                >
                  <Plus size={16} /> Add Money
                </button>
                <button
                  onClick={fetchWalletData}
                  disabled={loading}
                  className="flex items-center gap-2 px-4 py-3 rounded-2xl bg-white/5 border border-white/10 text-white/60 hover:text-white hover:bg-white/10 active:scale-95 text-xs font-bold transition-all disabled:opacity-40"
                >
                  <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
                </button>
              </div>
            </div>
          </div>
        </motion.div>

        {/* ── Security badge ── */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="flex items-center gap-2 justify-center py-2"
        >
          <Shield size={12} className="text-green-400/60" />
          <span className="text-[10px] text-white/30 font-bold uppercase tracking-widest">
            100% Secure • Powered by Razorpay
          </span>
          <Zap size={12} className="text-brand-400/60" />
        </motion.div>

        {/* ── Transactions ── */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
          <div className="flex items-center justify-between mb-4 px-1">
            <h3 className="text-sm font-black text-white uppercase tracking-widest italic">Transaction History</h3>
            {transactions.length > 0 && (
              <span className="text-[10px] font-bold text-white/30 uppercase tracking-widest">{transactions.length} records</span>
            )}
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-20 bg-white/5 animate-pulse rounded-2xl" />
              ))}
            </div>
          ) : transactions.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-white/10 p-10 text-center bg-white/2">
              <div className="w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center mx-auto mb-4">
                <Wallet size={22} className="text-white/20" />
              </div>
              <p className="text-white/40 font-bold uppercase tracking-widest text-sm">No transactions yet</p>
              <p className="text-xs text-white/20 mt-2 font-medium">Add money to your wallet to get started.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {transactions.map((tx, idx) => (
                <motion.div
                  key={tx._id || idx}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.05 + idx * 0.04 }}
                  className="flex items-center gap-4 bg-[#15181e] border border-white/5 rounded-2xl p-4"
                >
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 ${
                    tx.type === 'credit' ? 'bg-green-500/15 text-green-400' : 'bg-red-500/15 text-red-400'
                  }`}>
                    {tx.type === 'credit' ? <ArrowDownLeft size={20} /> : <ArrowUpRight size={20} />}
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="text-white font-black uppercase tracking-wider text-sm truncate">
                      {tx.type === 'credit' ? 'Wallet Top-up' : 'Order Payment'}
                    </p>
                    <p className="text-[11px] text-white/30 font-medium mt-0.5">
                      {new Date(tx.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric', month: 'short', year: 'numeric',
                        hour: '2-digit', minute: '2-digit',
                      })}
                    </p>
                  </div>

                  <div className="text-right flex-shrink-0">
                    <p className={`font-black text-base ${tx.type === 'credit' ? 'text-green-400' : 'text-white'}`}>
                      {tx.type === 'credit' ? '+' : '-'}₹{tx.amount}
                    </p>
                    <div className="flex items-center justify-end gap-1 mt-0.5">
                      {tx.status === 'success'
                        ? <CheckCircle size={11} className="text-green-400" />
                        : tx.status === 'failed'
                          ? <AlertCircle size={11} className="text-red-400" />
                          : <Clock size={11} className="text-amber-400" />}
                      <p className={`text-[10px] font-black uppercase tracking-wider ${
                        tx.status === 'success' ? 'text-green-400' :
                        tx.status === 'failed'  ? 'text-red-400'   : 'text-amber-400'
                      }`}>
                        {tx.status}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </div>

      {/* ── Add Money Modal ── */}
      <AnimatePresence>
        {showModal && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50"
              onClick={() => { if (!paying) setShowModal(false); }}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 30 }}
              className="fixed inset-0 flex items-end sm:items-center justify-center p-4 z-50 pointer-events-none"
            >
              <div className="w-full max-w-md bg-[#15181e] border border-white/10 rounded-3xl p-7 pointer-events-auto relative shadow-2xl">
                <button
                  onClick={() => { if (!paying) setShowModal(false); }}
                  className="absolute top-5 right-5 p-2 text-white/30 hover:text-white bg-white/5 rounded-full transition-colors"
                >
                  <X size={18} />
                </button>

                {/* Header */}
                <div className="text-center mb-7">
                  <div className="w-16 h-16 rounded-2xl bg-green-500/20 flex items-center justify-center mx-auto mb-4">
                    <Wallet size={28} className="text-green-400" />
                  </div>
                  <h2 className="text-2xl font-black text-white uppercase italic tracking-tight">Add Money</h2>
                  <p className="text-xs text-white/40 mt-2 font-bold uppercase tracking-widest">Secured by Razorpay</p>
                </div>

                {/* Amount input */}
                <div className="relative mb-4">
                  <span className="absolute left-5 top-1/2 -translate-y-1/2 text-2xl font-black text-white/40">₹</span>
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="0"
                    min={1}
                    className="w-full bg-white/5 border border-white/10 focus:border-green-500 focus:ring-1 focus:ring-green-500 rounded-2xl py-5 pl-12 pr-5 text-3xl font-black text-white placeholder-white/20 outline-none transition-all text-center"
                    autoFocus
                    disabled={paying}
                  />
                </div>

                {/* Quick amounts */}
                <div className="flex gap-2 mb-7 justify-center">
                  {QUICK_AMOUNTS.map(val => (
                    <button
                      key={val}
                      onClick={() => setAmount(val.toString())}
                      disabled={paying}
                      className={`flex-1 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all disabled:opacity-40 ${
                        amount === val.toString()
                          ? 'bg-green-600 text-white border border-green-500'
                          : 'bg-white/5 hover:bg-white/10 border border-white/10 text-white/60'
                      }`}
                    >
                      ₹{val}
                    </button>
                  ))}
                </div>

                {/* Secure payment notice */}
                <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl px-4 py-3 mb-5">
                  <Shield size={14} className="text-green-400 flex-shrink-0" />
                  <p className="text-[11px] text-white/50 font-bold">
                    100% secure payment powered by Razorpay
                  </p>
                </div>

                {/* Pay button */}
                <button
                  onClick={handleAddMoney}
                  disabled={paying || !amount || parseInt(amount) < 1}
                  className="w-full py-4 rounded-2xl bg-green-600 hover:bg-green-500 active:scale-95 text-white font-black uppercase tracking-widest text-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(34,197,94,0.3)]"
                >
                  {paying ? (
                    <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Processing…</>
                  ) : (
                    <>Pay ₹{parseInt(amount) || 0} via Razorpay</>
                  )}
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
