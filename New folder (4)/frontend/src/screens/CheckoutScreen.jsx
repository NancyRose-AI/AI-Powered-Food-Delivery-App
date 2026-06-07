import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MapPin, CreditCard, TicketPercent, ArrowRight, Truck, ShieldCheck, User as UserIcon, Phone, MapPinOff } from 'lucide-react';
import TopBar from '../components/ui/TopBar';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import FoodImg from '../components/ui/FoodImg';
import { clearCart } from '../features/cart/cartSlice';
import { initiateOrderPayment, verifyOrderPayment } from '../features/payments/paymentSlice';
import { apiClient } from '../services/api';

// Fallback Haversine calculation if Google Maps is not ready
function getDistanceFromLatLonInKm(lat1, lon1, lat2, lon2) {
  var R = 6371; 
  var dLat = deg2rad(lat2-lat1);  
  var dLon = deg2rad(lon2-lon1); 
  var a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) * 
    Math.sin(dLon/2) * Math.sin(dLon/2); 
  var c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)); 
  var d = R * c; 
  return d;
}
function deg2rad(deg) {
  return deg * (Math.PI/180);
}

export default function CheckoutScreen() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const location = useLocation();
  const { user, token } = useSelector((state) => state.auth);
  
  // Extract strictly from Redux state to guarantee Cart consistency
  const { 
    items, subtotal, deliveryFee, tax, total,
    walletDiscount, loyaltyDiscount, couponDiscount, pointsDiscount, couponCode,
    restaurantId, weather, weatherSurcharge 
  } = useSelector((state) => state.cart);

  console.log('[DEBUG] CheckoutScreen render - items count:', items?.length || 0, 'items data:', items);

  const [notes, setNotes] = useState('');
  const [method, setMethod] = useState('razorpay');
  const [placing, setPlacing] = useState(false);
  const [orderConfirmed, setorderConfirmed] = useState(false);

  // Address Logic
  const savedAddress = user?.currentAddress;
  const addressStr = savedAddress 
    ? `${savedAddress.address || ''}, ${savedAddress.city || ''}, ${savedAddress.pincode || ''}`.replace(/,\s*,/g, ',').replace(/^,|,$/g, '').trim()
    : 'Default Address';

  // Use Exact Payables matching Cart logic
  const platformFee = 5; 
  const grandTotal = total || 0;

  // Load Razorpay SDK
  const [razorpayReady, setRazorpayReady] = useState(!!window.Razorpay);
  useEffect(() => {
    if (window.Razorpay) {
      setRazorpayReady(true);
      return;
    }
    if (!document.getElementById('razorpay-checkout')) {
      const script = document.createElement('script');
      script.id = 'razorpay-checkout';
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      script.onload = () => {
        console.log('[Razorpay] SDK loaded successfully');
        setRazorpayReady(true);
      };
      script.onerror = () => {
        console.error('[Razorpay] SDK failed to load');
        setRazorpayReady(false);
      };
      document.body.appendChild(script);
    }
  }, []);

  const handleRazorpay = async (initResponse) => {
    // Backend returns: { razorpayOrder, keyId } — no pre-created order object
    const { razorpayOrder, keyId } = initResponse;

    if (!razorpayOrder || !keyId) {
      alert('Payment gateway error: Invalid order data received. Please try again.');
      setPlacing(false);
      return;
    }

    const options = {
      key: keyId,
      amount: razorpayOrder.amount,       // Amount in paise from backend (authoritative)
      currency: razorpayOrder.currency || 'INR',
      name: 'FoodFlow',
      description: 'Food Order Payment',
      order_id: razorpayOrder.id,
      handler: async (response) => {
        // response = { razorpay_order_id, razorpay_payment_id, razorpay_signature }
        try {
          // Verify signature on backend → backend creates order in DB after verification
          const verifyRes = await dispatch(verifyOrderPayment({
            razorpayOrderId: response.razorpay_order_id,
            razorpayPaymentId: response.razorpay_payment_id,
            razorpaySignature: response.razorpay_signature
          })).unwrap();

          // Clear cart and navigate to live tracking
          setorderConfirmed(true);
          dispatch(clearCart());
          setTimeout(() => {
            navigate(`/track/${verifyRes.order._id}`, { replace: true });
          }, 1500);
        } catch (error) {
          console.error('Payment verification failed:', error);
          const msg = typeof error === 'string'
            ? error
            : (error?.message || error?.error?.description || 'Payment verification failed. Please contact support.');
          alert(`❌ ${msg}`);
          setPlacing(false);
        }
      },
      modal: {
        ondismiss: () => {
          // User closed the payment modal without completing payment
          setPlacing(false);
        }
      },
      prefill: {
        name: user?.name || '',
        email: user?.email || '',
        contact: user?.phone || ''
      },
      theme: { color: '#f97316' },
      notes: {
        address: addressStr
      }
    };

    if (window.Razorpay) {
      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', (resp) => {
        console.error('Razorpay payment failed:', resp.error);
        alert(`Payment Failed: ${resp.error?.description || 'Unknown error. Please try again.'}`);
        setPlacing(false);
      });
      rzp.open();
    } else {
      alert('Razorpay SDK failed to load. Please refresh the page and try again.');
      setPlacing(false);
    }
  };

  // Sync Redux cart items → backend DB before payment
  // Handles cases where items were added via syncAddToCart (offline/local only)
  const syncCartToBackend = async () => {
    try {
      // Clear backend cart first, then re-add all items from Redux state
      await apiClient.post('/user/cart/clear');
      for (const item of items) {
        const foodId = item.foodId?._id || item.foodId || item._id;
        const restaurantId = item.foodId?.restaurantId || item.restaurantId;
        const qty = item.quantity || item.qty || 1;
        if (foodId && restaurantId) {
          await apiClient.post('/user/cart/add', { foodId, quantity: qty, restaurantId });
        }
      }
      console.log('[Checkout] Cart synced to backend successfully');
    } catch (err) {
      console.warn('[Checkout] Cart sync warning:', err?.message || err);
      // Non-fatal: backend may already have correct cart from async addToCart
    }
  };

  const placeOrder = async () => {
    console.log('[DEBUG] placeOrder items check:', items);
    if (!items || items.length === 0) {
      alert('Your cart is empty.');
      return;
    }
    setPlacing(true);

    try {
      // Always sync cart to backend before payment to ensure consistency
      await syncCartToBackend();

      if (method === 'cod') {
        // ── Cash on Delivery flow ──────────────────────────────────
        const { data } = await apiClient.post('/user/orders', {
          deliveryAddress: addressStr,
          notes,
          paymentMethod: 'cod',
          couponCode,
          walletDiscount, loyaltyDiscount, couponDiscount, pointsDiscount
        });

        if (data.success) {
          // Set confirmed FIRST so the empty-cart guard doesn't redirect to /cart
          setorderConfirmed(true);
          dispatch(clearCart());
          setTimeout(() => {
            navigate(`/track/${data.data._id}`, { replace: true });
          }, 1500);
        } else {
          throw new Error(data.message || 'Failed to place COD order.');
        }
      } else {
        // ── Razorpay Online Payment flow ───────────────────────────
        // Step 1: Create Razorpay order on backend
        const initData = await dispatch(initiateOrderPayment({
          deliveryAddress: addressStr,
          notes,
          couponCode,
          walletDiscount,
          loyaltyDiscount,
          couponDiscount,
          pointsDiscount
        })).unwrap();

        // Step 2: Open Razorpay checkout popup
        handleRazorpay(initData);
        // Note: setPlacing(false) is handled inside handleRazorpay
        // either on modal dismiss or on verification error
      }
    } catch (err) {
      console.error('Checkout failed (raw error):', err);
      let errMsg;
      if (typeof err === 'string') {
        errMsg = err;
      } else if (err instanceof Error) {
        errMsg = err.message;
      } else if (err?.message) {
        errMsg = err.message;
      } else if (err?.error) {
        errMsg = typeof err.error === 'string' ? err.error : err.error?.description;
      } else {
        errMsg = 'Failed to process checkout. Please try again.';
      }
      alert(`❌ ${errMsg}`);
      setPlacing(false);
    }
  };

  if (orderConfirmed) {
    return (
      <div className="min-h-screen bg-[#0f1115] flex flex-col items-center justify-center p-6 text-center animate-in fade-in zoom-in duration-500">
        <div className="w-24 h-24 rounded-full bg-green-500/20 text-green-400 flex items-center justify-center mb-6 shadow-[0_0_40px_rgba(34,197,94,0.3)]">
          <ShieldCheck size={48} />
        </div>
        <h2 className="text-3xl font-black text-white italic uppercase tracking-tighter mb-2">
          {method === 'cod' ? 'Order Placed Successfully! 🛒' : 'Payment Successful 🎉'}
        </h2>
        <p className="text-brand-400 text-lg font-bold mb-8 animate-pulse">
          {method === 'cod' ? 'Starting Live Tracking & AI ETA...' : 'Opening Live Tracking...'}
        </p>
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-brand-500"></div>
      </div>
    );
  }

  useEffect(() => {
    if (!items?.length && !orderConfirmed) {
      navigate('/cart', { replace: true });
    }
  }, [items, orderConfirmed, navigate]);

  if (!items?.length && !orderConfirmed) {
    return null; // Return null while redirecting
  }

  const getArrivalExpected = (mins) => {
    const d = new Date(Date.now() + mins * 60000);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="min-h-screen bg-[#0f1115] pb-24">
      <TopBar title="PAYMENT METHOD" backTo="/cart" />

      <div className="mx-auto max-w-7xl px-6 py-24 sm:px-8">
        <div className="grid gap-8 lg:grid-cols-3">
          
          <div className="space-y-8 lg:col-span-2">
            
            {/* Section 1: Cart Items */}
            <section>
              <div className="mb-4 flex items-center justify-between border-b border-white/5 pb-4">
                <h3 className="text-xl font-black text-white italic uppercase">{items.length} ITEMS SELECTED</h3>
              </div>

              <div className="space-y-4">
                {items.map((it, index) => (
                  <Card key={`${it.foodId?._id || it.id || 'item'}-${index}`} className="p-4 sm:p-6" hover={false}>
                    <div className="flex gap-6">
                      <div className="h-24 w-24 shrink-0 overflow-hidden rounded-3xl sm:h-32 sm:w-32">
                        <FoodImg
                          src={it.foodId?.image || it.image}
                          alt={it.foodId?.name || it.name}
                          type="food"
                          className="h-full w-full object-cover"
                        />
                      </div>
                      
                      <div className="flex flex-1 flex-col justify-center">
                        <h4 className="text-lg font-black text-white leading-tight">
                          {it.foodId?.name || it.name}
                        </h4>
                        <div className="mt-4 flex items-center justify-between">
                          <span className="text-sm font-black text-muted">QTY: {it.qty || it.quantity}</span>
                          <span className="text-xl font-black text-brand-500 italic">
                            ₹{it.price * (it.qty || it.quantity)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </section>

            {/* Section 4: Payment Method */}
            <section>
              <div className="mb-4 flex items-center gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-brand-600/20 text-brand-500">
                  <CreditCard size={20} />
                </div>
                <h3 className="text-lg font-black text-white uppercase tracking-widest italic">Payment Method</h3>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {[
                  { id: 'razorpay', label: 'Online Payment', sub: 'Cards, UPI, Wallets' },
                  { id: 'cod', label: 'Cash on Delivery', sub: 'Pay at your door' }
                ].map((m) => (
                  <button
                    key={m.id}
                    onClick={() => setMethod(m.id)}
                    className={`
                      relative overflow-hidden rounded-2xl border p-6 text-left transition-all duration-300
                      ${method === m.id 
                        ? 'border-brand-600/50 bg-brand-600/10 shadow-[0_0_30px_rgba(249,115,22,0.15)]' 
                        : 'border-white/5 bg-white/5 hover:bg-white/10'}
                    `}
                  >
                    <div className={`text-base font-black uppercase tracking-wide ${method === m.id ? 'text-brand-500' : 'text-white'}`}>
                      {m.label}
                    </div>
                    <div className="text-xs text-muted mt-1 font-medium">{m.sub}</div>
                    
                    {method === m.id && (
                      <motion.div 
                        layoutId="active-method"
                        className="absolute top-6 right-6 text-brand-500"
                      >
                        <ShieldCheck size={24} />
                      </motion.div>
                    )}
                  </button>
                ))}
              </div>
            </section>
          </div>

          {/* Right Column: Billing & Actions */}
          <div className="space-y-6 lg:sticky lg:top-24 h-fit">
            
            {/* Section 3: Bill Details */}
            <Card className="p-8" hover={false}>
              <h3 className="text-xl font-black text-white italic uppercase tracking-tight mb-6">Bill Details</h3>
              
              {weatherSurcharge > 0 && (
                <div className="mb-6 p-4 rounded-2xl bg-orange-500/10 border border-orange-500/20 text-xs text-orange-400 font-medium flex items-start gap-3">
                  <span className="text-base">⛈️</span>
                  <div>
                    <strong className="block mb-0.5">Adverse Weather Surcharge</strong>
                    A surcharge of ₹{weatherSurcharge} is included in the delivery fee due to {weather.toLowerCase()} conditions.
                  </div>
                </div>
              )}

              <div className="space-y-4 border-b border-white/5 pb-6">
                <div className="flex justify-between text-sm">
                  <span className="font-bold text-muted uppercase">Subtotal</span>
                  <span className="font-black text-white italic">₹{subtotal}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="font-bold text-muted uppercase">
                    Delivery Fee
                    {weatherSurcharge > 0 && <span className="text-[10px] text-orange-400 block font-normal lowercase">(includes ₹{weatherSurcharge} weather surcharge)</span>}
                  </span>
                  <span className="font-black text-white italic">₹{deliveryFee}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="font-bold text-muted uppercase">Platform Fee</span>
                  <span className="font-black text-white italic">₹{platformFee}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="font-bold text-muted uppercase">GST & Taxes</span>
                  <span className="font-black text-white italic">₹{tax}</span>
                </div>

                {couponDiscount > 0 && (
                  <div className="flex justify-between text-sm text-green-500 pt-2 border-t border-white/5">
                    <span className="font-black uppercase italic tracking-widest">Coupon Discount</span>
                    <span className="font-black italic">−₹{couponDiscount}</span>
                  </div>
                )}
                {pointsDiscount > 0 && (
                  <div className="flex justify-between text-sm text-green-500">
                    <span className="font-black uppercase italic tracking-widest">Points Discount</span>
                    <span className="font-black italic">−₹{pointsDiscount}</span>
                  </div>
                )}
                {walletDiscount > 0 && (
                  <div className="flex justify-between text-sm text-green-500">
                    <span className="font-black uppercase italic tracking-widest">Wallet Discount</span>
                    <span className="font-black italic">−₹{walletDiscount}</span>
                  </div>
                )}
                {loyaltyDiscount > 0 && (
                  <div className="flex justify-between text-sm text-green-500">
                    <span className="font-black uppercase italic tracking-widest">Loyalty Discount</span>
                    <span className="font-black italic">−₹{loyaltyDiscount}</span>
                  </div>
                )}
              </div>

              <div className="mt-6 flex items-center justify-between mb-8">
                <div className="flex flex-col">
                  <span className="text-xs font-black text-muted uppercase tracking-[0.2em]">Grand Total</span>
                  <span className="text-3xl font-black text-brand-500 italic tracking-tighter">₹{grandTotal}</span>
                </div>
              </div>

              {/* Section 6: Place Order Button */}
              <Button 
                className="w-full py-6 text-xl shadow-premium uppercase italic tracking-tight" 
                variant="primary"
                onClick={placeOrder}
                loading={placing}
                disabled={placing}
              >
                {placing
                  ? (method === 'razorpay' ? 'Processing Payment...' : 'Placing Order...')
                  : method === 'razorpay'
                    ? <><span>PAY &amp; PLACE ORDER</span> <ArrowRight size={24} className="ml-2" /></>
                    : <><span>PLACE ORDER</span> <ArrowRight size={24} className="ml-2" /></>
                }
              </Button>
            </Card>

            <div className="flex items-center justify-center gap-6 grayscale opacity-30">
              <img src="https://upload.wikimedia.org/wikipedia/commons/b/b5/PayPal.svg" alt="PayPal" className="h-4" />
              <img src="https://upload.wikimedia.org/wikipedia/commons/5/5e/Visa_Inc._logo.svg" alt="Visa" className="h-4" />
              <img src="https://upload.wikimedia.org/wikipedia/commons/2/2a/Mastercard-logo.svg" alt="Mastercard" className="h-4" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
