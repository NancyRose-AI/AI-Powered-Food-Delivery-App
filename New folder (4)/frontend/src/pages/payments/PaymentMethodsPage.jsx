import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { CreditCard, Wallet, Landmark, Plus, Trash2, CheckCircle2, ArrowLeft, Loader2, Sparkles } from 'lucide-react';
import {
  fetchPaymentMethods,
  addPaymentMethod,
  deletePaymentMethod,
  setDefaultPaymentMethod
} from '../../features/payments/paymentSlice';
import TopBar from '../../components/ui/TopBar';

export default function PaymentMethodsPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { paymentMethods, loading } = useSelector((state) => state.payments);
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({ type: 'card', provider: 'Visa', last4: '', upiId: '' });
  const [actionLoading, setActionLoading] = useState(null);

  useEffect(() => {
    dispatch(fetchPaymentMethods());
  }, [dispatch]);

  const handleAddMethod = async (e) => {
    e.preventDefault();
    setActionLoading('add');
    try {
      let payload = { type: formData.type };
      if (formData.type === 'card') {
        if (!formData.last4 || formData.last4.length !== 4) throw new Error('Invalid card last 4 digits');
        payload = { ...payload, provider: formData.provider, last4: formData.last4, tokenId: `tok_${Date.now()}` };
      } else if (formData.type === 'upi') {
        if (!formData.upiId || !formData.upiId.includes('@')) throw new Error('Invalid UPI ID');
        payload = { ...payload, provider: 'UPI', upiId: formData.upiId };
      } else {
        payload = { ...payload, provider: 'Razorpay Wallet' };
      }

      await dispatch(addPaymentMethod(payload)).unwrap();
      setShowAddForm(false);
      setFormData({ type: 'card', provider: 'Visa', last4: '', upiId: '' });
    } catch (err) {
      alert(err.message || 'Failed to add payment method');
    } finally {
      setActionLoading(null);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this payment method?')) return;
    setActionLoading(id);
    try {
      await dispatch(deletePaymentMethod(id)).unwrap();
    } catch (err) {
      alert('Failed to delete payment method');
    } finally {
      setActionLoading(null);
    }
  };

  const handleSetDefault = async (id) => {
    setActionLoading(id);
    try {
      await dispatch(setDefaultPaymentMethod(id)).unwrap();
    } catch (err) {
      alert('Failed to set default payment method');
    } finally {
      setActionLoading(null);
    }
  };

  const getIcon = (type) => {
    switch(type) {
      case 'card': return CreditCard;
      case 'upi': return Landmark;
      case 'wallet': return Wallet;
      default: return CreditCard;
    }
  };

  return (
    <div className="min-h-screen bg-[#0f1115] text-white pb-24 relative overflow-hidden">
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-brand-600/20 blur-[120px] pointer-events-none" />
      
      <TopBar title="PAYMENT METHODS" backTo="/profile" />

      <main className="max-w-3xl mx-auto px-6 mt-8 relative z-10">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-black italic tracking-tighter uppercase mb-1">Your Wallet</h1>
            <p className="text-muted text-sm font-medium">Manage your saved cards, UPI, and wallets securely.</p>
          </div>
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="flex items-center justify-center w-12 h-12 rounded-2xl bg-brand-500 text-white shadow-lg hover:scale-105 transition-transform"
          >
            <Plus className={`w-6 h-6 transition-transform ${showAddForm ? 'rotate-45' : ''}`} />
          </button>
        </div>

        <AnimatePresence>
          {showAddForm && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-8 overflow-hidden"
            >
              <form onSubmit={handleAddMethod} className="bg-white/5 border border-white/10 p-6 rounded-[2rem] backdrop-blur-md">
                <h3 className="text-xl font-bold mb-6">Add New Method</h3>
                
                <div className="flex gap-4 mb-6 overflow-x-auto pb-2 custom-scrollbar">
                  {['card', 'upi', 'wallet'].map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setFormData({ ...formData, type: t })}
                      className={`px-6 py-3 rounded-xl font-bold uppercase tracking-wider text-xs border transition-all shrink-0 ${
                        formData.type === t ? 'bg-brand-500/20 border-brand-500 text-brand-400' : 'bg-white/5 border-white/10 text-muted hover:bg-white/10'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>

                {formData.type === 'card' && (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-muted uppercase tracking-wider mb-2">Card Provider</label>
                      <select 
                        value={formData.provider}
                        onChange={(e) => setFormData({...formData, provider: e.target.value})}
                        className="w-full bg-[#15181e] border border-white/10 rounded-xl px-4 py-3 text-white focus:border-brand-500 outline-none"
                      >
                        <option value="Visa">Visa</option>
                        <option value="Mastercard">Mastercard</option>
                        <option value="Amex">American Express</option>
                        <option value="RuPay">RuPay</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-muted uppercase tracking-wider mb-2">Last 4 Digits</label>
                      <input 
                        type="text" 
                        maxLength="4"
                        placeholder="e.g. 1234"
                        value={formData.last4}
                        onChange={(e) => setFormData({...formData, last4: e.target.value.replace(/\D/g,'')})}
                        className="w-full bg-[#15181e] border border-white/10 rounded-xl px-4 py-3 text-white focus:border-brand-500 outline-none"
                      />
                    </div>
                  </div>
                )}

                {formData.type === 'upi' && (
                  <div>
                    <label className="block text-xs font-bold text-muted uppercase tracking-wider mb-2">UPI ID</label>
                    <input 
                      type="text" 
                      placeholder="e.g. username@upi"
                      value={formData.upiId}
                      onChange={(e) => setFormData({...formData, upiId: e.target.value})}
                      className="w-full bg-[#15181e] border border-white/10 rounded-xl px-4 py-3 text-white focus:border-brand-500 outline-none"
                    />
                  </div>
                )}

                <button 
                  type="submit"
                  disabled={actionLoading === 'add'}
                  className="w-full mt-8 py-4 rounded-xl bg-brand-500 hover:bg-brand-400 text-white font-black uppercase tracking-widest text-sm transition-colors flex justify-center items-center gap-2 disabled:opacity-50"
                >
                  {actionLoading === 'add' ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Securely Add Method'}
                </button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="space-y-4">
          {paymentMethods.length === 0 ? (
            <div className="text-center py-12 bg-white/5 border border-white/5 rounded-[2rem]">
              <Wallet className="w-12 h-12 text-white/20 mx-auto mb-4" />
              <p className="text-muted font-medium">No saved payment methods found.</p>
            </div>
          ) : (
            paymentMethods.map((method) => {
              const Icon = getIcon(method.type);
              return (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  key={method._id} 
                  className={`relative p-6 rounded-[2rem] border transition-all ${
                    method.isDefault 
                      ? 'bg-gradient-to-br from-brand-900/30 to-[#15181e] border-brand-500/30 shadow-[0_0_20px_rgba(249,115,22,0.1)]' 
                      : 'bg-white/5 border-white/10 hover:border-white/20'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${method.isDefault ? 'bg-brand-500/20 text-brand-400' : 'bg-white/10 text-white/60'}`}>
                        <Icon className="w-6 h-6" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-bold text-lg capitalize">{method.provider || method.type}</h3>
                          {method.isDefault && (
                            <span className="flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-green-400 bg-green-500/10 px-2 py-0.5 rounded-full">
                              <CheckCircle2 className="w-3 h-3" /> Default
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-muted font-mono mt-1">
                          {method.type === 'card' ? `•••• •••• •••• ${method.last4}` : method.upiId || 'Wallet Account'}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      {!method.isDefault && (
                        <button 
                          onClick={() => handleSetDefault(method._id)}
                          disabled={actionLoading === method._id}
                          className="px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-bold transition-colors"
                        >
                          Set Default
                        </button>
                      )}
                      <button 
                        onClick={() => handleDelete(method._id)}
                        disabled={actionLoading === method._id}
                        className="p-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-500 transition-colors"
                      >
                        {actionLoading === method._id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })
          )}
        </div>
        
        <div className="mt-12 text-center flex items-center justify-center gap-2 text-xs text-muted font-medium">
          <Sparkles className="w-4 h-4 text-brand-500" />
          Card numbers are securely tokenized and never stored on our servers.
        </div>
      </main>
    </div>
  );
}
