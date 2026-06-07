import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { Receipt, CheckCircle2, XCircle, Clock, RotateCcw, Loader2 } from 'lucide-react';
import { fetchPaymentHistory } from '../../features/payments/paymentSlice';
import TopBar from '../../components/ui/TopBar';
import FoodImg from '../../components/ui/FoodImg';

const filters = ['all', 'success', 'failed', 'refunded'];

export default function PaymentHistoryPage() {
  const dispatch = useDispatch();
  const { paymentHistory, loading } = useSelector((state) => state.payments);
  const [activeFilter, setActiveFilter] = useState('all');

  useEffect(() => {
    dispatch(fetchPaymentHistory(activeFilter));
  }, [dispatch, activeFilter]);

  const getStatusIcon = (status) => {
    switch (status) {
      case 'success': return <CheckCircle2 className="w-5 h-5 text-green-500" />;
      case 'failed': return <XCircle className="w-5 h-5 text-red-500" />;
      case 'refunded': return <RotateCcw className="w-5 h-5 text-purple-500" />;
      default: return <Clock className="w-5 h-5 text-amber-500" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'success': return 'bg-green-500/10 text-green-500 border-green-500/20';
      case 'failed': return 'bg-red-500/10 text-red-500 border-red-500/20';
      case 'refunded': return 'bg-purple-500/10 text-purple-500 border-purple-500/20';
      default: return 'bg-amber-500/10 text-amber-500 border-amber-500/20';
    }
  };

  return (
    <div className="min-h-screen bg-[#0f1115] text-white pb-24 relative overflow-hidden">
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-brand-600/10 blur-[120px] pointer-events-none" />
      
      <TopBar title="PAYMENT HISTORY" backTo="/profile" />

      <main className="max-w-3xl mx-auto px-6 mt-8 relative z-10">
        <div className="mb-8">
          <h1 className="text-3xl font-black italic tracking-tighter uppercase mb-1">Your Transactions</h1>
          <p className="text-muted text-sm font-medium">Keep track of your orders, subscriptions, and refunds.</p>
        </div>

        {/* Filters */}
        <div className="flex gap-3 mb-8 overflow-x-auto pb-2 custom-scrollbar">
          {filters.map((f) => (
            <button
              key={f}
              onClick={() => setActiveFilter(f)}
              className={`px-6 py-2.5 rounded-xl font-bold uppercase tracking-wider text-[11px] border transition-all shrink-0 ${
                activeFilter === f 
                  ? 'bg-brand-500/20 border-brand-500 text-brand-400' 
                  : 'bg-white/5 border-white/10 text-muted hover:bg-white/10'
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Loading State */}
        {loading && paymentHistory.length === 0 && (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-brand-500 animate-spin" />
          </div>
        )}

        {/* Empty State */}
        {!loading && paymentHistory.length === 0 && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-16 bg-white/[0.02] border border-white/5 rounded-[2rem]"
          >
            <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-6">
              <Receipt className="w-10 h-10 text-white/20" />
            </div>
            <h3 className="text-xl font-bold mb-2">No Transactions Found</h3>
            <p className="text-muted text-sm font-medium">
              {activeFilter === 'all' 
                ? "You haven't made any payments yet." 
                : `You don't have any ${activeFilter} transactions.`}
            </p>
          </motion.div>
        )}

        {/* Transaction List */}
        <div className="space-y-4">
          <AnimatePresence>
            {paymentHistory.map((txn, idx) => (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ delay: idx * 0.05 }}
                key={txn._id} 
                className="p-5 rounded-[1.5rem] bg-white/[0.03] border border-white/10 hover:bg-white/[0.05] transition-colors flex items-center justify-between"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-white/5 overflow-hidden border border-white/10 shrink-0">
                    {txn.image ? (
                      <FoodImg src={txn.image} alt={txn.title} type="food" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-muted">
                        <Receipt className="w-6 h-6" />
                      </div>
                    )}
                  </div>
                  <div>
                    <h3 className="font-bold text-[15px] leading-tight mb-1">{txn.title}</h3>
                    <div className="flex items-center gap-2 text-xs font-medium">
                      <span className="text-muted capitalize">{txn.type} • {txn.paymentMethod}</span>
                    </div>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <div className="font-black text-lg tracking-tight mb-1">
                    ₹{txn.amount}
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded border ${getStatusColor(txn.status)}`}>
                      {txn.status}
                    </span>
                    <span className="text-[10px] text-white/40 font-mono">
                      {new Date(txn.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

      </main>
    </div>
  );
}
