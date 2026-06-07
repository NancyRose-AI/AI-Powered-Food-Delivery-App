import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Trash2, Minus, Plus, ShoppingBag, ArrowRight, IndianRupee, MapPin, RefreshCw } from 'lucide-react';
import { useState, useEffect, useCallback } from 'react';
import TopBar from '../components/ui/TopBar';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import FoodImg from '../components/ui/FoodImg';
import { WalletSection, LoyaltySection } from '../components/cart/WalletLoyalty';
import { updateCartItem, removeFromCart, clearCart, applyWalletDiscount, applyLoyaltyDiscount, applyCouponDiscount, applyPointsDiscount, updateWeather } from '../features/cart/cartSlice';
import { getOrderStats } from '../features/orders/ordersSlice';
import { calculatePoints } from '../utils/points';

// ── Weather helpers ──────────────────────────────────────────────────────────
// Maps Open-Meteo WMO weather code → our internal condition label
const WMO_TO_CONDITION = (code) => {
  if (code === 0 || code === 1)                    return 'Clear';       // clear / mainly clear
  if (code === 2 || code === 3)                    return 'Cloudy';      // partly/overcast
  if ([45, 48].includes(code))                     return 'Cloudy';      // fog
  if ([51, 53, 55, 56, 57].includes(code))         return 'Light Rain';  // drizzle
  if ([61, 63, 80, 81].includes(code))             return 'Light Rain';  // light/moderate rain
  if ([65, 82].includes(code))                     return 'Heavy Rain';  // heavy rain
  if ([71, 73, 75, 77, 85, 86].includes(code))     return 'Heavy Rain';  // snow
  if ([95, 96, 99].includes(code))                 return 'Stormy';      // thunderstorm
  return 'Clear';
};

const WEATHER_DISPLAY = {
  Clear:      { emoji: '☀️',  label: 'Clear',       color: 'text-yellow-400',  bg: 'bg-yellow-500/10',  border: 'border-yellow-500/20' },
  Cloudy:     { emoji: '⛅',  label: 'Cloudy',      color: 'text-gray-300',    bg: 'bg-gray-500/10',    border: 'border-gray-500/20'   },
  'Light Rain':{ emoji: '🌦️', label: 'Light Rain',  color: 'text-blue-400',   bg: 'bg-blue-500/10',    border: 'border-blue-500/20'   },
  'Heavy Rain':{ emoji: '🌧️', label: 'Heavy Rain',  color: 'text-blue-500',   bg: 'bg-blue-600/10',    border: 'border-blue-600/20'   },
  Stormy:     { emoji: '⛈️',  label: 'Stormy',      color: 'text-orange-400',  bg: 'bg-orange-500/10',  border: 'border-orange-500/20' },
};

// Helper for distance display
const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371;
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
};

export default function CartScreen() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { items, subtotal, tax, deliveryFee, total, walletDiscount, loyaltyDiscount, couponDiscount, pointsDiscount, weather, weatherSurcharge } = useSelector((state) => state.cart);
  
  console.log('[DEBUG] CartScreen render - items count:', items?.length || 0, 'items data:', items);
  const { stats } = useSelector((state) => state.orders);
  const { user } = useSelector((state) => state.auth);
  const cart = useSelector((state) => state.cart);
  const walletBalance = user?.walletBalance || 0;
  
  // Calculate distance for display
  const restaurantCoords = cart?.items?.[0]?.restaurantId?.coordinates?.coordinates;
  const userLat = user?.currentAddress?.latitude;
  const userLon = user?.currentAddress?.longitude;
  
  const distance = (restaurantCoords && userLat && userLon) 
    ? calculateDistance(userLat, userLon, restaurantCoords[1], restaurantCoords[0])
    : null;

  // ── Real-time weather detection ─────────────────────────────────────────
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [weatherCity, setWeatherCity]       = useState('');
  const [weatherError, setWeatherError]     = useState('');

  const fetchRealWeather = useCallback(async () => {
    if (!navigator.geolocation) {
      setWeatherError('Geolocation not supported by your browser.');
      return;
    }
    setWeatherLoading(true);
    setWeatherError('');
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        try {
          const { latitude: lat, longitude: lon } = coords;
          // Open-Meteo: free, no API key, CORS-friendly
          const res = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=weathercode,temperature_2m&timezone=auto`
          );
          const data = await res.json();
          const wmoCode  = data?.current?.weathercode ?? 0;
          const tempC    = data?.current?.temperature_2m ?? null;
          const condition = WMO_TO_CONDITION(wmoCode);

          // Reverse-geocode city name (Open-Meteo timezone gives region hint)
          const tz = data?.timezone ?? '';
          const cityGuess = tz.split('/').pop()?.replace(/_/g, ' ') || '';
          setWeatherCity(`${cityGuess}${tempC !== null ? ` • ${Math.round(tempC)}°C` : ''}`);

          // Dispatch to backend so surcharge recalculates
          dispatch(updateWeather(condition));
        } catch (err) {
          console.error('Weather fetch error:', err);
          setWeatherError('Could not fetch live weather. Defaulting to Clear.');
        } finally {
          setWeatherLoading(false);
        }
      },
      (err) => {
        setWeatherLoading(false);
        setWeatherError('Location access denied. Enable location to see live weather.');
      },
      { timeout: 8000 }
    );
  }, [dispatch]);

  useEffect(() => {
    dispatch(getOrderStats());
    fetchRealWeather(); // auto-detect on mount
  }, [dispatch, fetchRealWeather]);

  const [couponCode, setCouponCode] = useState('');
  const [isCouponApplied, setIsCouponApplied] = useState(couponDiscount > 0);
  
  const [redeemedPoints, setRedeemedPoints] = useState(pointsDiscount / 10 || 0);
  const [isPointsRedeemed, setIsPointsRedeemed] = useState(pointsDiscount > 0);
  
  const availablePoints = calculatePoints(stats.total);
  const redeemableDiscount = availablePoints >= 5 ? availablePoints * 10 : 0;
  
  const platformFee = 20;
  
  // Calculate final total with new discounts
  const totalSavings = (walletDiscount || 0) + (loyaltyDiscount || 0) + (couponDiscount || 0) + (pointsDiscount || 0);

  const handleApplyCoupon = () => {
    if (couponCode === 'FOOD50') {
      dispatch(applyCouponDiscount({ code: 'FOOD50', discount: 50 }));
      setIsCouponApplied(true);
    }
  };

  const handleRemoveCoupon = () => {
    dispatch(applyCouponDiscount({ code: null, discount: 0 }));
    setIsCouponApplied(false);
    setCouponCode('');
  };

  const handleRedeemPoints = () => {
    if (availablePoints < 5) {
      alert("You need at least 5 points to redeem rewards.");
      return;
    }
    dispatch(applyPointsDiscount(availablePoints * 10));
    setRedeemedPoints(availablePoints);
    setIsPointsRedeemed(true);
  };

  const handleRemovePoints = () => {
    dispatch(applyPointsDiscount(0));
    setRedeemedPoints(0);
    setIsPointsRedeemed(false);
  };

  const handleApplyWallet = () => {
    // Wallet Balance is taken from user profile
    const discount = Math.floor(walletBalance / 1000);
    
    console.log('Dispatching applyWalletDiscount:', discount);
    dispatch(applyWalletDiscount(discount));
  };

  const handleRemoveWallet = () => {
    dispatch(applyWalletDiscount(0));
  };

  const handleSetQty = (foodId, quantity) => {
    console.log('DEBUG: handleSetQty clicked', { foodId, quantity });
    if (quantity < 1) {
        console.log('DEBUG: Removing item', foodId);
        dispatch(removeFromCart(foodId));
    } else {
        console.log('DEBUG: Updating item', { foodId, quantity });
        dispatch(updateCartItem({ foodId, quantity }))
          .then(res => console.log('Update Success:', res))
          .catch(err => console.error('Update Failed:', err));
    }
  };

  const handleRemove = (foodId) => {
    console.log('[DEBUG] handleRemove called with foodId:', foodId);
    dispatch(removeFromCart(foodId))
      .then(res => console.log('Remove Success:', res))
      .catch(err => console.error('Remove Failed:', err));
  };

  const handleClearCart = () => {
    dispatch(clearCart());
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen">
        <TopBar title="MY CART" backTo="/home" />
        <div className="flex flex-col items-center justify-center pt-40 px-6 text-center">
          <motion.div 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="grid h-32 w-32 place-items-center rounded-full bg-white/5 border border-white/5 text-brand-500 shadow-premium"
          >
            <ShoppingBag size={48} />
          </motion.div>
          <h2 className="mt-8 text-3xl font-black text-white italic uppercase tracking-tighter">Your cart is empty</h2>
          <p className="mt-4 max-w-xs text-sm font-medium text-muted">
            Looks like you haven't added anything to your cart yet.
          </p>
          <Button 
            className="mt-10 px-12" 
            variant="primary" 
            size="lg"
            onClick={() => navigate('/restaurants')}
          >
            EXPLORE RESTAURANTS
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <TopBar title="MY CART" backTo="/home" />

      <div className="mx-auto max-w-7xl px-6 py-24 sm:px-8">
        <div className="grid gap-12 lg:grid-cols-3">
          {/* Cart Items */}
          <div className="space-y-6 lg:col-span-2">
            <div className="flex items-center justify-between border-b border-white/5 pb-6">
              <h3 className="text-xl font-black text-white italic uppercase">{items.length} ITEMS SELECTED</h3>
              <Button variant="ghost" size="sm" className="text-rose-500 hover:text-rose-400" onClick={handleClearCart}>
                CLEAR ALL
              </Button>
            </div>

            <AnimatePresence mode="popLayout">
              {items.map((it) => {
                return (
                  <motion.div
                    key={it.foodId?._id || it.id}
                    layout
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                  >
                    <Card className="p-4 sm:p-6" hover={false}>
                      <div className="flex gap-6">
                        <div className="h-24 w-24 shrink-0 overflow-hidden rounded-3xl sm:h-32 sm:w-32">
                          <FoodImg
                            src={it.foodId?.image || it.image}
                            alt={it.foodId?.name || it.name}
                            type="food"
                            className="h-full w-full object-cover"
                          />
                        </div>
                        
                        <div className="flex flex-1 flex-col justify-between">
                          <div>
                            <div className="flex items-start justify-between gap-4">
                              <Link to={`/restaurants/${it.foodId?.restaurantId || it.restaurantId}`}>
                                <h4 className="text-lg font-black text-white leading-tight hover:text-brand-500 transition-colors">
                                  {it.foodId?.name || it.name}
                                </h4>
                              </Link>
                              <button 
                              onClick={() => {
                                console.log('[DEBUG] Delete button clicked. Item:', it);
                                handleRemove(it.foodId?._id || it.foodId || it.id);
                              }}
                              className="text-muted hover:text-rose-500 transition-colors"
                              >
                              <Trash2 size={18} />
                              </button>
                            </div>
                          </div>

                          <div className="mt-4 flex items-center justify-between">
                            <div className="flex items-center rounded-2xl bg-white/5 p-1 border border-white/5">
                              <button 
                                className="grid h-8 w-8 place-items-center rounded-xl hover:bg-white/5 text-white transition-colors"
                                onClick={() => handleSetQty(it.foodId?._id || it.foodId || it.id, (it.qty || it.quantity) - 1)}
                              >
                                <Minus size={14} />
                              </button>
                              <span className="w-10 text-center text-sm font-black text-white">
                                {it.qty || it.quantity}
                              </span>
                              <button 
                                className="grid h-8 w-8 place-items-center rounded-xl hover:bg-white/5 text-white transition-colors"
                                onClick={() => handleSetQty(it.foodId?._id || it.foodId || it.id, (it.qty || it.quantity) + 1)}
                              >
                                <Plus size={14} />
                              </button>
                            </div>
                            <div className="flex items-center gap-0.5 text-xl font-black text-white">
                              <IndianRupee size={16} className="text-brand-500" />
                              {it.price * (it.qty || it.quantity)}
                            </div>
                          </div>
                        </div>
                      </div>
                    </Card>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>

          {/* Summary */}
          <div className="lg:sticky lg:top-24 h-fit">
            <Card className="p-8" hover={false}>
              <h3 className="text-xl font-black text-white italic uppercase tracking-tight mb-8">Order Summary</h3>
              
              {/* Live Weather Card */}
              {(() => {
                const wd = WEATHER_DISPLAY[weather] || WEATHER_DISPLAY['Clear'];
                return (
                  <div className={`mb-6 p-4 rounded-2xl border space-y-3 ${wd.bg} ${wd.border}`}>
                    {/* Header row */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-muted" />
                        <span className="text-xs font-bold text-muted uppercase tracking-wider">Live Weather</span>
                      </div>
                      <button
                        onClick={fetchRealWeather}
                        disabled={weatherLoading}
                        className="text-muted hover:text-white transition-colors disabled:opacity-40"
                        title="Refresh weather"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 ${weatherLoading ? 'animate-spin' : ''}`} />
                      </button>
                    </div>

                    {/* Main weather display */}
                    {weatherLoading ? (
                      <div className="flex items-center gap-2 py-2">
                        <div className="w-4 h-4 rounded-full border-2 border-brand-500 border-t-transparent animate-spin" />
                        <span className="text-xs text-muted font-medium">Detecting your location weather...</span>
                      </div>
                    ) : weatherError ? (
                      <div className="text-xs text-rose-400 font-medium py-1">{weatherError}</div>
                    ) : (
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span className="text-3xl">{wd.emoji}</span>
                          <div>
                            <p className={`text-sm font-black uppercase tracking-tight ${wd.color}`}>{wd.label}</p>
                            {weatherCity && (
                              <p className="text-[10px] text-muted font-medium mt-0.5">{weatherCity}</p>
                            )}
                          </div>
                        </div>
                        {weatherSurcharge > 0 && (
                          <div className="text-right">
                            <p className="text-xs font-black text-orange-400">+₹{weatherSurcharge}</p>
                            <p className="text-[10px] text-muted">surcharge</p>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Surcharge warning */}
                    {!weatherLoading && weatherSurcharge > 0 && (
                      <div className="p-2.5 rounded-xl bg-orange-500/10 border border-orange-500/20 text-xs text-orange-400 font-medium leading-relaxed">
                        ⚠️ A <strong>₹{weatherSurcharge} weather surcharge</strong> has been added to your delivery fee due to {wd.label.toLowerCase()} conditions at your location.
                      </div>
                    )}
                  </div>
                );
              })()}

              <div className="space-y-4 border-b border-white/10 pb-6 mb-6">
                <div className="flex justify-between text-sm">
                  <span className="font-bold text-muted uppercase">Items Total</span>
                  <span className="font-black text-white italic">₹{subtotal}</span>
                </div>
                {isCouponApplied && (
                    <div className="flex justify-between text-sm text-green-500">
                        <span className="font-bold uppercase">Coupon Discount</span>
                        <span className="font-black italic">-₹{couponDiscount}</span>
                    </div>
                )}
                {isPointsRedeemed && (
                    <div className="flex justify-between text-sm text-green-500">
                        <span className="font-bold uppercase">Points Discount</span>
                        <span className="font-black italic">-₹{pointsDiscount}</span>
                    </div>
                )}
                {walletDiscount > 0 && (
                    <div className="flex justify-between text-sm text-green-500">
                        <span className="font-bold uppercase">Wallet Discount</span>
                        <span className="font-black italic">-₹{walletDiscount}</span>
                    </div>
                )}
                {loyaltyDiscount > 0 && (
                    <div className="flex justify-between text-sm text-green-500">
                        <span className="font-bold uppercase">Loyalty Discount</span>
                        <span className="font-black italic">-₹{loyaltyDiscount}</span>
                    </div>
                )}
                <div className="flex justify-between text-sm">
                  <span className="font-bold text-muted uppercase">
                    Delivery Fee {distance ? `(${distance.toFixed(1)} KM)` : ''}
                    {weatherSurcharge > 0 && <span className="text-[10px] text-orange-400 block font-normal lowercase">(includes ₹{weatherSurcharge} weather surcharge)</span>}
                  </span>
                  <span className="font-black text-white italic">₹{deliveryFee}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="font-bold text-muted uppercase">Platform Fee</span>
                  <span className="font-black text-white italic">₹5</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="font-bold text-muted uppercase">GST & Taxes</span>
                  <span className="font-black text-white italic">₹{tax}</span>
                </div>
              </div>

              {/* Coupon Section */}
              <div className="mb-6">
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    placeholder="Coupon Code" 
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    disabled={isCouponApplied}
                    className="flex-1 rounded-2xl bg-white/5 border border-white/10 px-4 py-3 text-sm text-white" 
                  />
                  {!isCouponApplied ? (
                    <Button variant="secondary" className="px-6 border-orange-500 bg-white/5 text-white" onClick={handleApplyCoupon}>Apply</Button>
                  ) : (
                    <Button variant="secondary" className="px-6 bg-red-500 text-white border-none" onClick={handleRemoveCoupon}>Remove</Button>
                  )}
                </div>
                {isCouponApplied && (
                  <div className="mt-2 text-sm text-green-500">
                    <p>Coupon Applied Successfully</p>
                    <p>Discount Applied: -₹{couponDiscount}</p>
                  </div>
                )}
              </div>

              {/* Wallet & Loyalty */}
              <div className="space-y-3 mb-6">
                  <div className="flex justify-between items-center p-4 rounded-2xl bg-white/5 border border-white/5">
                      <div className="text-xs font-bold text-muted uppercase">
                        <p>Wallet: ₹{walletBalance}</p>
                        {walletBalance < total ? (
                            <p className="text-rose-500 text-[10px]">Insufficient wallet balance</p>
                        ) : (
                             walletDiscount > 0 && <p className="text-green-500">Wallet Applied ✓</p>
                        )}
                      </div>
                      {walletDiscount > 0 ? (
                        <Button variant="secondary" size="sm" className="text-xs bg-red-500 text-white border-none" onClick={handleRemoveWallet}>Remove Wallet</Button>
                      ) : (
                        <Button variant="secondary" size="sm" className="text-xs border-orange-500 bg-white/5 text-white" onClick={handleApplyWallet} disabled={walletBalance <= 0}>Apply Wallet</Button>
                      )}
                  </div>
                  <div className="flex justify-between items-center p-4 rounded-2xl bg-white/5 border border-white/5">
                    <div className="text-xs font-bold text-muted uppercase">
                        <p>Available Points: {availablePoints}</p>
                        <p>Redeemable Discount: ₹{redeemableDiscount}</p>
                        {isPointsRedeemed && <p className="text-green-500">Redeemed: {redeemedPoints} pts</p>}
                    </div>
                    {!isPointsRedeemed ? (
                        <Button variant="secondary" size="sm" className="text-xs border-orange-500 bg-white/5 text-white" onClick={handleRedeemPoints}>Redeem</Button>
                    ) : (
                        <Button variant="secondary" size="sm" className="text-xs bg-red-500 text-white border-none" onClick={handleRemovePoints}>Remove</Button>
                    )}
                  </div>
                  {isPointsRedeemed && (
                    <div className="text-sm text-green-500 px-4">
                        <p>Discount Applied: -₹{pointsDiscount}</p>
                    </div>
                  )}
              </div>

              <div className="flex justify-between items-center mb-8 bg-green-500/10 p-4 rounded-2xl border border-green-500/20">
                <span className="text-xs font-black text-green-500 uppercase italic">You Saved ₹{totalSavings} Today!</span>
              </div>

              <div className="flex justify-between items-center mb-8">
                <span className="text-lg font-black text-white uppercase italic">Grand Total</span>
                <span className="text-2xl font-black text-brand-500 italic">₹{total}</span>
              </div>

              <Button 
                className="w-full py-5 text-lg shadow-premium" 
                variant="primary"
                onClick={() => navigate('/checkout')}
              >
                CHECKOUT <ArrowRight size={20} className="ml-2" />
              </Button>
            </Card>

            <p className="mt-6 px-4 text-center text-[10px] font-bold text-muted uppercase tracking-[0.2em] leading-relaxed">
              By placing the order, you agree to FoodFlow's <br />
              <span className="text-white">Terms of Service</span> and <span className="text-white">Privacy Policy</span>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
