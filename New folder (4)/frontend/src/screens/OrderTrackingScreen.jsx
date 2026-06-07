import { useEffect, useState, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Navigation, Clock, ChefHat, CheckCircle2, XCircle, Cpu, AlertTriangle, RefreshCw } from 'lucide-react';
import { useSelector } from 'react-redux';
import { apiClient } from '../services/api';
import { connectSocket, trackOrder, SOCKET_EVENTS } from '../services/socket';
import TopBar from '../components/ui/TopBar';

// ─────────────────────────────────────────────────────────────────────────────
// Constants — defined OUTSIDE component so they are always stable references
// ─────────────────────────────────────────────────────────────────────────────
const STATUS_STAGES = ['pending', 'confirmed', 'preparing', 'ready', 'out_for_delivery', 'arrived', 'delivered'];
const STATUS_LABELS = {
  pending:          '⏳ Order Placed',
  confirmed:        '✅ Confirmed',
  preparing:        '👨‍🍳 Preparing',
  ready:            '📦 Ready for Pickup',
  out_for_delivery: '🚴 Out for Delivery',
  arrived:          '🎉 Arrived!',
  delivered:        '🎉 Delivered!',
  cancelled:        '❌ Cancelled',
};

const DARK_MAP_STYLES = [
  { elementType: 'geometry',             stylers: [{ color: '#1a1d24' }] },
  { elementType: 'labels.text.fill',     stylers: [{ color: '#6b7280' }] },
  { elementType: 'labels.text.stroke',   stylers: [{ color: '#1a1d24' }] },
  { featureType: 'road', elementType: 'geometry',        stylers: [{ color: '#2d3139' }] },
  { featureType: 'road', elementType: 'geometry.stroke', stylers: [{ color: '#1f2229' }] },
  { featureType: 'road.highway', elementType: 'geometry', stylers: [{ color: '#3a3f4a' }] },
  { featureType: 'water', elementType: 'geometry',       stylers: [{ color: '#0f1115' }] },
  { featureType: 'poi',     stylers: [{ visibility: 'off' }] },
  { featureType: 'transit', stylers: [{ visibility: 'off' }] },
];

const PIN_PATH = 'M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z';
const CIRCLE_PATH = 'M -8,0 A 8,8 0 1,0 8,0 A 8,8 0 1,0 -8,0 Z';

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────
function isValidCoord(c) {
  return c && typeof c.lat === 'number' && typeof c.lng === 'number' && !isNaN(c.lat) && !isNaN(c.lng);
}

// Load the Google Maps script once globally (idempotent)
let gmapsScriptPromise = null;
function loadGoogleMapsScript(apiKey) {
  if (window.google?.maps) return Promise.resolve();
  if (gmapsScriptPromise) return gmapsScriptPromise;
  gmapsScriptPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places`;
    script.async = true;
    script.defer = true;
    script.onload  = resolve;
    script.onerror = reject;
    document.head.appendChild(script);
  });
  return gmapsScriptPromise;
}

// Load the Leaflet script once globally (idempotent)
let leafletScriptPromise = null;
function loadLeafletScript() {
  if (window.L) return Promise.resolve();
  if (leafletScriptPromise) return leafletScriptPromise;
  leafletScriptPromise = new Promise((resolve, reject) => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
    link.crossOrigin = '';
    document.head.appendChild(link);

    const script = document.createElement('script');
    script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
    script.crossOrigin = '';
    script.async = true;
    script.defer = true;
    script.onload  = resolve;
    script.onerror = reject;
    document.head.appendChild(script);
  });
  return leafletScriptPromise;
}

// ─────────────────────────────────────────────────────────────────────────────
// NativeMap — renders Google Map or falls back to Leaflet if API/auth fails
// ─────────────────────────────────────────────────────────────────────────────
function NativeMap({ restaurantLoc, customerLoc, courierPos, apiKey }) {
  const containerRef = useRef(null);
  
  // Google Maps refs
  const mapObjRef    = useRef(null);
  const markersRef   = useRef({});
  const polylineRef  = useRef(null);

  // Leaflet refs
  const leafletMapRef      = useRef(null);
  const leafletMarkersRef  = useRef({});
  const leafletPolylineRef = useRef(null);

  const [mapProvider, setMapProvider] = useState('google'); // 'google' | 'leaflet'
  const [mapLoading,  setMapLoading]  = useState(true);
  const [mapError,    setMapError]    = useState(null);

  // Initialize Leaflet Map
  const initLeafletMap = useCallback(() => {
    setMapProvider('leaflet');
    setMapLoading(true);
    loadLeafletScript()
      .then(() => {
        setMapLoading(false);
        const L = window.L;
        const div = containerRef.current;
        if (!div) return;

        if (!leafletMapRef.current) {
          leafletMapRef.current = L.map(div, {
            zoomControl: false,
            attributionControl: false,
          });

          // Add premium dark tile layer from CartoDB
          L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
            maxZoom: 20
          }).addTo(leafletMapRef.current);
        }

        const map = leafletMapRef.current;

        // Leaflet custom icons using inline SVGs to match the premium theme
        const pinHtml = (color) => `
          <svg viewBox="0 0 24 24" width="30" height="30" style="filter: drop-shadow(0px 2px 4px rgba(0,0,0,0.5));">
            <path fill="${color}" stroke="#fff" stroke-width="1.5" d="${PIN_PATH}" />
          </svg>
        `;

        const circleHtml = (color) => `
          <svg viewBox="-10 -10 20 20" width="18" height="18" style="filter: drop-shadow(0px 2px 4px rgba(0,0,0,0.5));">
            <path fill="${color}" stroke="#fff" stroke-width="2" d="${CIRCLE_PATH}" />
          </svg>
        `;

        const restIcon = L.divIcon({ html: pinHtml('#f97316'), iconSize: [30, 30], iconAnchor: [15, 30], className: '' });
        const custIcon = L.divIcon({ html: pinHtml('#3b82f6'), iconSize: [30, 30], iconAnchor: [15, 30], className: '' });
        const courierIcon = L.divIcon({ html: circleHtml('#22c55e'), iconSize: [18, 18], iconAnchor: [9, 9], className: '' });

        // Restaurant marker
        if (!leafletMarkersRef.current.restaurant) {
          leafletMarkersRef.current.restaurant = L.marker([restaurantLoc.lat, restaurantLoc.lng], { icon: restIcon }).addTo(map);
        } else {
          leafletMarkersRef.current.restaurant.setLatLng([restaurantLoc.lat, restaurantLoc.lng]);
        }

        // Customer marker
        if (!leafletMarkersRef.current.customer) {
          leafletMarkersRef.current.customer = L.marker([customerLoc.lat, customerLoc.lng], { icon: custIcon }).addTo(map);
        } else {
          leafletMarkersRef.current.customer.setLatLng([customerLoc.lat, customerLoc.lng]);
        }

        // Courier marker
        if (isValidCoord(courierPos)) {
          if (!leafletMarkersRef.current.courier) {
            leafletMarkersRef.current.courier = L.marker([courierPos.lat, courierPos.lng], { icon: courierIcon }).addTo(map);
          } else {
            leafletMarkersRef.current.courier.setLatLng([courierPos.lat, courierPos.lng]);
          }
        }

        // Polyline path
        const pts = [[restaurantLoc.lat, restaurantLoc.lng]];
        if (isValidCoord(courierPos)) pts.push([courierPos.lat, courierPos.lng]);
        pts.push([customerLoc.lat, customerLoc.lng]);

        if (!leafletPolylineRef.current) {
          leafletPolylineRef.current = L.polyline(pts, {
            color: '#f97316',
            weight: 4,
            opacity: 0.85
          }).addTo(map);
        } else {
          leafletPolylineRef.current.setLatLngs(pts);
        }

        // Fit bounds
        const bounds = L.latLngBounds([[restaurantLoc.lat, restaurantLoc.lng], [customerLoc.lat, customerLoc.lng]]);
        if (isValidCoord(courierPos)) bounds.extend([courierPos.lat, courierPos.lng]);
        map.fitBounds(bounds, { padding: [40, 40] });
      })
      .catch((err) => {
        console.error('[NativeMap] Leaflet fallback failed:', err);
        setMapError('Map failed to load');
        setMapLoading(false);
      });
  }, [restaurantLoc, customerLoc, courierPos]);

  // Main Map Init Effect
  useEffect(() => {
    if (!isValidCoord(restaurantLoc) || !isValidCoord(customerLoc)) return;

    // Listen for Google Maps Auth Failure
    window.gm_authFailure = () => {
      console.warn('[NativeMap] Google Maps auth failure detected. Switching to Leaflet fallback...');
      initLeafletMap();
    };

    // If key is empty or not set, go straight to Leaflet
    if (!apiKey || apiKey === 'undefined' || apiKey.startsWith('YOUR_')) {
      console.warn('[NativeMap] Google Maps API key is missing or invalid. Using Leaflet fallback...');
      initLeafletMap();
      return;
    }

    loadGoogleMapsScript(apiKey)
      .then(() => {
        // Double check provider wasn't switched to Leaflet in the meantime
        if (mapProvider === 'leaflet') return;

        setMapLoading(false);
        const gm  = window.google.maps;
        const div = containerRef.current;
        if (!div) return;

        // ── Create Google Map once ──
        if (!mapObjRef.current) {
          mapObjRef.current = new gm.Map(div, {
            center: restaurantLoc,
            zoom: 13,
            disableDefaultUI: true,
            gestureHandling: 'greedy',
            styles: DARK_MAP_STYLES,
          });
        }

        const map    = mapObjRef.current;
        const anchor = new gm.Point(12, 22);

        // ── Restaurant marker ──
        if (!markersRef.current.restaurant) {
          markersRef.current.restaurant = new gm.Marker({
            position: restaurantLoc,
            map,
            title: '🍽 Restaurant',
            icon: { path: PIN_PATH, fillColor: '#f97316', fillOpacity: 1, strokeColor: '#fff', strokeWeight: 1.5, scale: 1.8, anchor },
            zIndex: 10,
          });
        } else {
          markersRef.current.restaurant.setPosition(restaurantLoc);
        }

        // ── Customer marker ──
        if (!markersRef.current.customer) {
          markersRef.current.customer = new gm.Marker({
            position: customerLoc,
            map,
            title: '🏠 Your Location',
            icon: { path: PIN_PATH, fillColor: '#3b82f6', fillOpacity: 1, strokeColor: '#fff', strokeWeight: 1.5, scale: 1.8, anchor },
            zIndex: 10,
          });
        } else {
          markersRef.current.customer.setPosition(customerLoc);
        }

        // ── Courier marker ──
        if (isValidCoord(courierPos)) {
          if (!markersRef.current.courier) {
            markersRef.current.courier = new gm.Marker({
              position: courierPos,
              map,
              title: '🚴 Rider',
              icon: { path: CIRCLE_PATH, fillColor: '#22c55e', fillOpacity: 1, strokeColor: '#fff', strokeWeight: 2, scale: 1.2, anchor: new gm.Point(0, 0) },
              zIndex: 20,
            });
          } else {
            markersRef.current.courier.setPosition(courierPos);
          }
        }

        // ── Polyline ──
        const pts = [restaurantLoc];
        if (isValidCoord(courierPos)) pts.push(courierPos);
        pts.push(customerLoc);

        if (!polylineRef.current) {
          polylineRef.current = new gm.Polyline({
            path: pts,
            strokeColor:   '#f97316',
            strokeWeight:  4,
            strokeOpacity: 0.85,
            geodesic: true,
            map,
          });
        } else {
          polylineRef.current.setPath(pts);
        }

        // ── Fit bounds ──
        const bounds = new gm.LatLngBounds();
        bounds.extend(restaurantLoc);
        bounds.extend(customerLoc);
        if (isValidCoord(courierPos)) bounds.extend(courierPos);
        map.fitBounds(bounds, 50);
      })
      .catch((err) => {
        console.warn('[NativeMap] Google Maps failed to load, trying Leaflet fallback...', err);
        initLeafletMap();
      });

    // Cleanup: remove markers/polyline when component unmounts
    return () => {
      // Clean Google Map
      if (mapObjRef.current) {
        Object.values(markersRef.current).forEach((m) => { try { m.setMap(null); } catch (_) {} });
        if (polylineRef.current) { try { polylineRef.current.setMap(null); } catch (_) {} }
        markersRef.current = {};
        polylineRef.current = null;
        mapObjRef.current = null;
      }
      // Clean Leaflet Map
      if (leafletMapRef.current) {
        try { leafletMapRef.current.remove(); } catch (_) {}
        leafletMarkersRef.current = {};
        leafletPolylineRef.current = null;
        leafletMapRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update courier marker position when courierPos changes (separate effect)
  useEffect(() => {
    if (!isValidCoord(courierPos)) return;

    if (mapProvider === 'google' && mapObjRef.current) {
      const gm = window.google?.maps;
      if (!gm) return;

      if (!markersRef.current.courier) {
        const anchor = new gm.Point(0, 0);
        markersRef.current.courier = new gm.Marker({
          position: courierPos,
          map: mapObjRef.current,
          title: '🚴 Rider',
          icon: { path: CIRCLE_PATH, fillColor: '#22c55e', fillOpacity: 1, strokeColor: '#fff', strokeWeight: 2, scale: 1.2, anchor },
          zIndex: 20,
        });
      } else {
        markersRef.current.courier.setPosition(courierPos);
      }

      // Update polyline path
      if (polylineRef.current && isValidCoord(restaurantLoc) && isValidCoord(customerLoc)) {
        const pts = [restaurantLoc, courierPos, customerLoc];
        try { polylineRef.current.setPath(pts); } catch (_) {}
      }
    } else if (mapProvider === 'leaflet' && leafletMapRef.current) {
      const L = window.L;
      if (!L) return;

      const circleHtml = (color) => `
        <svg viewBox="-10 -10 20 20" width="18" height="18" style="filter: drop-shadow(0px 2px 4px rgba(0,0,0,0.5));">
          <path fill="${color}" stroke="#fff" stroke-width="2" d="${CIRCLE_PATH}" />
        </svg>
      `;
      const courierIcon = L.divIcon({ html: circleHtml('#22c55e'), iconSize: [18, 18], iconAnchor: [9, 9], className: '' });

      if (!leafletMarkersRef.current.courier) {
        leafletMarkersRef.current.courier = L.marker([courierPos.lat, courierPos.lng], { icon: courierIcon }).addTo(leafletMapRef.current);
      } else {
        leafletMarkersRef.current.courier.setLatLng([courierPos.lat, courierPos.lng]);
      }

      // Update polyline path
      if (leafletPolylineRef.current && isValidCoord(restaurantLoc) && isValidCoord(customerLoc)) {
        const pts = [
          [restaurantLoc.lat, restaurantLoc.lng],
          [courierPos.lat, courierPos.lng],
          [customerLoc.lat, customerLoc.lng]
        ];
        try { leafletPolylineRef.current.setLatLngs(pts); } catch (_) {}
      }
    }
  }, [courierPos, mapProvider, restaurantLoc, customerLoc]);

  if (mapError) {
    return (
      <div className="w-full h-full bg-[#15181e] flex flex-col items-center justify-center gap-3">
        <span className="text-3xl">🗺️</span>
        <p className="text-white/30 text-xs font-semibold">Map unavailable</p>
      </div>
    );
  }

  if (!isValidCoord(restaurantLoc) || !isValidCoord(customerLoc)) {
    return (
      <div className="w-full h-full bg-[#15181e] flex flex-col items-center justify-center gap-3">
        <span className="text-3xl">📍</span>
        <p className="text-white/30 text-xs font-semibold">Map unavailable — set your address in Profile</p>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full">
      {mapLoading && (
        <div className="absolute inset-0 bg-[#15181e] flex flex-col items-center justify-center gap-3 z-10">
          <div className="w-8 h-8 border-2 border-brand-500/50 border-t-brand-500 rounded-full animate-spin" />
          <p className="text-white/30 text-xs font-semibold">Loading Map…</p>
        </div>
      )}
      {/* The actual map is rendered into this div */}
      <div ref={containerRef} className="w-full h-full rounded-3xl" />
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
export default function OrderTrackingScreen({ embeddedOrderId }) {
  const { orderId: paramOrderId } = useParams();
  const navigate  = useNavigate();
  const orderId   = embeddedOrderId || paramOrderId;

  const { user }  = useSelector((s) => s.auth);
  const userId    = user?.id || user?._id;

  const [trackingData,  setTrackingData]  = useState(null);
  const [aiPrediction,  setAiPrediction]  = useState(null);
  const [error,         setError]         = useState(null);
  const [loadTimedOut,  setLoadTimedOut]  = useState(false);
  const [cancelling,    setCancelling]    = useState(false);
  const [cancelDone,    setCancelDone]    = useState(false);
  const [cancelError,   setCancelError]   = useState(null);
  const [confirmCancel, setConfirmCancel] = useState(false);

  const [courierPos,   setCourierPos]   = useState(null);
  const [realDistance, setRealDistance] = useState(null);

  /* ── Live ETA countdown ── */
  const etaBase  = useRef(null);
  const etaStamp = useRef(null);
  const [displayEta,     setDisplayEta]     = useState(null);
  const [displaySeconds, setDisplaySeconds] = useState(null);

  /* ── Minute ticker ── */
  useEffect(() => {
    const tick = setInterval(() => {
      if (etaBase.current == null || etaStamp.current == null) return;
      const elapsedMins = (Date.now() - etaStamp.current) / 60_000;
      setDisplayEta(Math.ceil(Math.max(0, etaBase.current - elapsedMins)));
    }, 60_000);
    return () => clearInterval(tick);
  }, []);

  /* ── Second ticker ── */
  useEffect(() => {
    const tick = setInterval(() => {
      if (etaStamp.current == null) return;
      const elapsedSecs = Math.floor((Date.now() - etaStamp.current) / 1000);
      setDisplaySeconds(59 - (elapsedSecs % 60));
    }, 1000);
    return () => clearInterval(tick);
  }, []);

  const resetEta = useCallback((minutes) => {
    if (minutes == null || minutes < 0) return;
    etaBase.current  = minutes;
    etaStamp.current = Date.now();
    setDisplayEta(Math.ceil(minutes));
    setDisplaySeconds(0);
  }, []);

  /* ── Fetch tracking + AI ETA ── */
  const fetchTracking = useCallback(async () => {
    try {
      const [trackRes, etaRes] = await Promise.all([
        apiClient.get(`/user/orders/${orderId}/tracking`),
        apiClient.get(`/user/orders/${orderId}/eta`),
      ]);
      setTrackingData(trackRes.data.data);
      setAiPrediction(etaRes.data.data);

      if (trackRes.data.data.courierLocation) {
        setCourierPos(trackRes.data.data.courierLocation);
      }

      const backendKm = trackRes.data.data.distanceKm || etaRes.data.data.distanceKm;
      if (backendKm && backendKm > 0) setRealDistance(`${backendKm.toFixed(1)} km`);

      const etaMins = etaRes.data.data.etaMinutes;
      if (etaBase.current === null && etaMins != null) resetEta(etaMins);
    } catch (err) {
      console.error('[Tracking] fetch error:', err);
      if (err?.response?.data?.code === 'NO_PROFILE_ADDRESS') {
        setError('NO_PROFILE_ADDRESS');
      } else {
        setError('Could not load tracking info. Check your connection and retry.');
      }
    }
  }, [orderId, resetEta]);

  /* ── Initial load + WebSocket ── */
  useEffect(() => {
    fetchTracking();

    const socket = connectSocket(userId);
    if (!socket) return;
    trackOrder(orderId);

    const onStatus = (payload) => {
      if (payload.orderId !== orderId) return;
      setTrackingData((prev) => prev ? { ...prev, orderStatus: payload.status } : null);
      apiClient.get(`/user/orders/${orderId}/eta`)
        .then((r) => { setAiPrediction(r.data.data); const m = r.data.data.etaMinutes; if (m != null && m >= 0) resetEta(m); })
        .catch(console.error);
    };

    const onLocation = (payload) => {
      if (payload.orderId !== orderId) return;
      setCourierPos({ lat: payload.latitude, lng: payload.longitude });
    };

    socket.on(SOCKET_EVENTS.ORDER_STATUS,      onStatus);
    socket.on(SOCKET_EVENTS.DELIVERY_LOCATION, onLocation);
    return () => {
      socket.off(SOCKET_EVENTS.ORDER_STATUS,      onStatus);
      socket.off(SOCKET_EVENTS.DELIVERY_LOCATION, onLocation);
    };
  }, [orderId, userId, fetchTracking, resetEta]);

  /* ── Loading timeout ── */
  useEffect(() => {
    const t = setTimeout(() => { if (!trackingData || !aiPrediction) setLoadTimedOut(true); }, 12000);
    return () => clearTimeout(t);
  }, [trackingData, aiPrediction]);

  /* ── Cancel handler ── */
  const handleConfirmCancel = async () => {
    setCancelling(true); setCancelError(null);
    try {
      await apiClient.put(`/user/orders/${orderId}/cancel`);
      setCancelDone(true); setConfirmCancel(false);
      setTrackingData((prev) => prev ? { ...prev, orderStatus: 'cancelled' } : null);
    } catch (err) {
      setCancelError(err?.response?.data?.message || 'Failed to cancel. Please try again.');
      fetchTracking();
    } finally { setCancelling(false); }
  };

  // ── 1. ERROR STATE ──
  if (error) {
    if (error === 'NO_PROFILE_ADDRESS') {
      return (
        <div className="min-h-screen bg-[#0f1115] flex flex-col items-center justify-center p-6 text-center">
          {!embeddedOrderId && <TopBar title="TRACK ORDER" backTo="/orders" />}
          <div className="mt-20 max-w-sm mx-auto">
            <div className="w-16 h-16 rounded-2xl bg-brand-500/20 flex items-center justify-center mx-auto mb-5">
              <Navigation size={28} className="text-brand-400" />
            </div>
            <h2 className="text-xl font-black text-white italic uppercase tracking-tight mb-3">Set Your Delivery Address</h2>
            <p className="text-white/50 text-sm font-medium mb-6 leading-relaxed">
              To track your order with a real-time ETA, please set your location in your Profile page first.
            </p>
            <button onClick={() => navigate('/profile')}
              className="w-full py-4 rounded-2xl bg-brand-600 text-white font-black uppercase tracking-widest text-sm hover:bg-brand-500 transition-all">
              Go to Profile → Set Address
            </button>
          </div>
        </div>
      );
    }
    return (
      <div className="min-h-screen bg-[#0f1115] flex flex-col items-center justify-center p-6">
        {!embeddedOrderId && <TopBar title="TRACK ORDER" backTo="/orders" />}
        <div className="mt-20 text-center">
          <AlertTriangle className="w-12 h-12 text-red-400 mx-auto mb-4" />
          <p className="text-red-400 font-bold mb-6">{error}</p>
          <button onClick={() => { setError(null); fetchTracking(); }}
            className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-brand-600 text-white font-black uppercase tracking-widest text-sm hover:bg-brand-500 transition-all mx-auto">
            <RefreshCw size={16} /> Retry
          </button>
        </div>
      </div>
    );
  }

  // ── 2. LOADING STATE ──
  if (!trackingData || !aiPrediction) {
    return (
      <div className="min-h-screen bg-[#0f1115] flex flex-col">
        {!embeddedOrderId && <TopBar title="LIVE TRACKING" backTo="/orders" />}
        <div className="flex-1 flex flex-col items-center justify-center gap-5 pt-20">
          {!loadTimedOut ? (
            <>
              <div className="relative">
                <div className="w-16 h-16 rounded-full border-4 border-brand-500/20 border-t-brand-500 animate-spin" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-6 h-6 rounded-full bg-brand-500/20 animate-ping" />
                </div>
              </div>
              <p className="text-white/40 text-sm font-semibold animate-pulse">Loading Live Tracking…</p>
            </>
          ) : (
            <>
              <AlertTriangle className="w-12 h-12 text-amber-400" />
              <p className="text-white/60 text-sm font-semibold">Taking too long to load.</p>
              <button onClick={() => { setLoadTimedOut(false); setError(null); fetchTracking(); }}
                className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-brand-600 text-white font-black uppercase tracking-widest text-sm hover:bg-brand-500 transition-all">
                <RefreshCw size={16} /> Retry
              </button>
            </>
          )}
        </div>
      </div>
    );
  }

  const { restaurantLocation, customerLocation, orderStatus } = trackingData;
  const isCancelled = orderStatus === 'cancelled';
  const isDelivered = orderStatus === 'delivered';
  const stepIdx     = STATUS_STAGES.indexOf(orderStatus);
  const progress    = isCancelled ? 100 : Math.max(5, Math.min((stepIdx / (STATUS_STAGES.length - 1)) * 100, 100));
  const canCancel   = !['out_for_delivery', 'delivered', 'cancelled'].includes(orderStatus) && !cancelDone;

  const etaDisplay = displayEta != null
    ? isDelivered ? '🎉 Arrived!' : displayEta <= 0 ? 'Any moment…' : `${displayEta} min`
    : 'Calculating…';

  return (
    <div className={`${embeddedOrderId ? 'pb-10' : 'min-h-screen pb-28'} bg-[#0f1115] text-white relative overflow-hidden`}>
      <div className="absolute -top-20 -left-20 w-80 h-80 rounded-full bg-brand-600/10 blur-[100px] pointer-events-none" />
      <div className="absolute -bottom-20 -right-20 w-60 h-60 rounded-full bg-purple-600/8 blur-[80px] pointer-events-none" />

      {!embeddedOrderId && <TopBar title="LIVE TRACKING" backTo="/orders" />}

      <main className={`${embeddedOrderId ? 'pt-4' : 'pt-24'} px-4 sm:px-6 max-w-lg mx-auto relative z-10 space-y-5`}>

        {/* ── MAP ─────────────────────────────────────────────────────────── */}
        <div className="h-72 sm:h-80 w-full rounded-3xl overflow-hidden border border-white/10 shadow-[0_0_40px_rgba(249,115,22,0.15)] relative">
          <NativeMap
            restaurantLoc={restaurantLocation}
            customerLoc={customerLocation}
            courierPos={courierPos}
            apiKey={import.meta.env.VITE_GOOGLE_MAPS_API_KEY}
          />

          {/* Live badge */}
          <div className="absolute top-3 left-3 flex items-center gap-1.5 bg-black/70 backdrop-blur-sm px-3 py-1.5 rounded-full border border-white/10 z-10">
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            <span className="text-white text-[10px] font-black uppercase tracking-widest">Live</span>
          </div>

          {/* Map legend */}
          <div className="absolute bottom-3 right-3 flex flex-col gap-1.5 bg-black/70 backdrop-blur-sm px-3 py-2.5 rounded-2xl border border-white/10 z-10">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-[#f97316] border border-white/20 flex-shrink-0" />
              <span className="text-white/70 text-[10px] font-bold">Restaurant</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-[#3b82f6] border border-white/20 flex-shrink-0" />
              <span className="text-white/70 text-[10px] font-bold">Your Location</span>
            </div>
            {isValidCoord(courierPos) && (
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-[#22c55e] border border-white/20 flex-shrink-0" />
                <span className="text-white/70 text-[10px] font-bold">Rider</span>
              </div>
            )}
          </div>
        </div>

        {/* ── CANCELLED STATE ── */}
        <AnimatePresence>
          {isCancelled && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              className="bg-rose-500/10 border border-rose-500/30 rounded-3xl p-6 text-center">
              <XCircle className="w-12 h-12 text-rose-400 mx-auto mb-3" />
              <h2 className="text-2xl font-black italic uppercase tracking-tighter text-rose-400 mb-1">Order Cancelled</h2>
              <p className="text-white/50 text-sm font-medium mb-4">Your order has been successfully cancelled. No charges applied.</p>
              <button onClick={() => navigate('/home')}
                className="px-6 py-3 rounded-2xl bg-rose-500/20 text-rose-400 font-black uppercase tracking-widest text-sm hover:bg-rose-500/30 transition-all">
                Back to Home
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── DELIVERED CELEBRATION ── */}
        <AnimatePresence>
          {isDelivered && (
            <motion.div initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 200, damping: 20 }}
              className="bg-gradient-to-br from-green-500/20 to-emerald-600/10 border border-green-500/30 rounded-3xl p-6 text-center">
              <div className="relative w-20 h-20 mx-auto mb-4">
                <motion.div animate={{ scale: [1, 1.15, 1], opacity: 1 }}
                  transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
                  className="absolute inset-0 rounded-full bg-green-500/20" />
                <div className="absolute inset-2 rounded-full bg-green-500/20 flex items-center justify-center">
                  <CheckCircle2 className="w-10 h-10 text-green-400" />
                </div>
              </div>
              <h2 className="text-2xl font-black italic uppercase tracking-tighter text-green-400 mb-1">🎉 Order Delivered!</h2>
              <p className="text-white/50 text-sm font-medium mb-5">Your food has arrived. Enjoy your meal!</p>
              <div className="flex gap-3">
                <button onClick={() => navigate('/home')}
                  className="flex-1 px-4 py-3 rounded-2xl bg-green-500/20 text-green-400 font-black uppercase tracking-widest text-xs hover:bg-green-500/30 transition-all">
                  Order Again
                </button>
                <button onClick={() => navigate(`/orders/${orderId}/rate`)}
                  className="flex-1 px-4 py-3 rounded-2xl bg-brand-600 text-white font-black uppercase tracking-widest text-xs hover:bg-brand-500 transition-all">
                  Rate Order ★
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── RIDER ON THE WAY ── */}
        <AnimatePresence>
          {orderStatus === 'out_for_delivery' && !isDelivered && (
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
              className="bg-brand-500/10 border border-brand-500/30 rounded-2xl px-4 py-3 flex items-center gap-3">
              <motion.div animate={{ x: [0, 6, 0] }} transition={{ repeat: Infinity, duration: 0.8, ease: 'easeInOut' }} className="text-2xl">🚴</motion.div>
              <div>
                <p className="text-brand-400 font-black text-sm uppercase tracking-widest">Rider is on the way!</p>
                <p className="text-white/40 text-xs font-medium">{displayEta && displayEta > 0 ? `~${displayEta} min away` : 'Arriving any moment…'}</p>
              </div>
              <div className="ml-auto flex gap-1">
                {[0, 1, 2].map(i => (
                  <motion.div key={i} animate={{ opacity: [0.2, 1, 0.2] }}
                    transition={{ repeat: Infinity, duration: 1.2, delay: i * 0.3 }}
                    className="w-1.5 h-1.5 rounded-full bg-brand-400" />
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── STATUS CARD ── */}
        {!isCancelled && (
          <div className="bg-[#15181e] border border-white/10 rounded-3xl p-6">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-2xl font-black italic uppercase tracking-tighter text-brand-500">
                  {STATUS_LABELS[orderStatus] || orderStatus}
                </h2>
                <p className="text-xs text-white/30 font-medium mt-1 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse inline-block" />
                  Real-time via WebSocket
                </p>
              </div>
              {isDelivered
                ? <div className="w-12 h-12 rounded-full bg-green-500/20 text-green-400 flex items-center justify-center"><CheckCircle2 size={24} /></div>
                : <div className="w-12 h-12 rounded-full bg-brand-500/20 text-brand-400 flex items-center justify-center animate-pulse"><ChefHat size={24} /></div>
              }
            </div>

            {/* Progress bar */}
            <div className="mb-2">
              <div className="w-full bg-white/5 h-2.5 rounded-full overflow-hidden">
                <motion.div initial={{ width: 0 }} animate={{ width: `${progress}%` }} transition={{ duration: 1, ease: 'easeOut' }}
                  className="h-full rounded-full bg-gradient-to-r from-brand-600 to-orange-400" />
              </div>
            </div>
            <div className="flex justify-between mb-5">
              {['Placed', 'Confirmed', 'Prep', 'Ready', 'On Way', 'Arrived', 'Done'].map((lbl, i) => (
                <span key={lbl} className={`text-[8px] font-black uppercase tracking-wider ${i <= stepIdx ? 'text-brand-400' : 'text-white/15'}`}>{lbl}</span>
              ))}
            </div>

            {/* ETA + Distance */}
            <div className="grid grid-cols-2 gap-3">
              <div className="p-4 rounded-2xl bg-white/5 border border-white/5">
                <div className="flex items-center gap-1.5 text-white/40 text-[10px] font-bold uppercase tracking-widest mb-1.5">
                  <Clock size={12} /> Live ETA
                </div>
                <motion.div key={displayEta} initial={{ scale: 1.15, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                  className="text-2xl font-black text-white">
                  {etaDisplay}
                </motion.div>
                {displayEta != null && displayEta > 0 && displaySeconds != null && (
                  <div className="text-[10px] text-white/30 font-semibold mt-1">{displaySeconds}s until next update</div>
                )}
              </div>
              <div className="p-4 rounded-2xl bg-white/5 border border-white/5">
                <div className="flex items-center gap-1.5 text-white/40 text-[10px] font-bold uppercase tracking-widest mb-1.5">
                  <Navigation size={12} /> Distance
                </div>
                <div className="text-2xl font-black text-white">{realDistance || 'Calculating…'}</div>
              </div>
            </div>
          </div>
        )}

        {/* ── AI PREDICTION CARD ── */}
        {!isCancelled && (
          <div className="bg-gradient-to-br from-[#1a1025] to-[#0f1115] border border-purple-500/20 rounded-3xl p-6 relative overflow-hidden">
            <div className="absolute -top-4 -right-4 w-32 h-32 bg-purple-500/10 blur-[50px] pointer-events-none" />
            <div className="flex items-center justify-between mb-5 relative z-10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-purple-500/20 flex items-center justify-center">
                  <Cpu size={18} className="text-purple-400" />
                </div>
                <div>
                  <h3 className="text-sm font-black italic uppercase tracking-tight text-white">AI ETA Prediction</h3>
                  <p className="text-[10px] text-purple-300/70 font-semibold mt-0.5">{aiPrediction.message}</p>
                </div>
              </div>
              <div className="text-right">
                <div className="text-[9px] font-bold text-purple-400/60 uppercase tracking-widest">Confidence</div>
                <div className="text-lg font-black text-white">{aiPrediction.confidence}%</div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-5 relative z-10">
              {[
                { label: 'Distance',     value: realDistance || aiPrediction.distanceText || 'Loading…' },
                { label: 'Weather',      value: aiPrediction.weather },
                { label: 'Traffic',      value: aiPrediction.traffic },
                { label: 'Est. Arrival', value: aiPrediction.expectedArrivalTime },
              ].map(({ label, value }) => (
                <div key={label} className="bg-white/5 rounded-2xl p-3 border border-white/5">
                  <div className="text-[9px] font-bold text-purple-300/60 uppercase tracking-widest mb-1">{label}</div>
                  <div className="text-sm font-bold text-white truncate">{value}</div>
                </div>
              ))}
            </div>

            <div className="bg-gradient-to-r from-purple-600 to-brand-600 rounded-2xl p-5 text-center relative z-10 shadow-[0_4px_30px_rgba(139,92,246,0.3)]">
              <div className="text-[10px] font-black text-white/60 uppercase tracking-widest mb-1">Predicted Arrival In</div>
              <motion.div key={displayEta} initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
                className="text-5xl font-black text-white">{etaDisplay}</motion.div>
              {displayEta != null && displayEta > 0 && displaySeconds != null && (
                <motion.div key={displaySeconds} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  className="text-lg font-bold text-white/50 mt-1">{String(displaySeconds).padStart(2, '0')}s</motion.div>
              )}
              <div className="text-xs text-white/50 font-semibold mt-1">
                {realDistance ? `Based on ${realDistance} real route • ${aiPrediction.traffic} traffic` : 'Calculating route distance…'}
              </div>
            </div>
          </div>
        )}

        {/* ── CANCEL ORDER BUTTON ── */}
        {canCancel && !isCancelled && !confirmCancel && (
          <button onClick={() => { setCancelError(null); setConfirmCancel(true); }}
            className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl border border-rose-500/40 bg-rose-500/10 text-rose-400 font-black uppercase tracking-widest text-sm hover:bg-rose-500/20 active:scale-95 transition-all duration-200">
            <XCircle size={18} /> Cancel Order
          </button>
        )}

        {/* ── CANCEL CONFIRMATION ── */}
        {confirmCancel && !isCancelled && (
          <div className="w-full rounded-2xl border border-rose-500/40 bg-rose-500/10 p-5">
            <p className="text-rose-300 font-bold text-center mb-1">Cancel this order?</p>
            <p className="text-white/40 text-xs text-center mb-4">This action cannot be undone.</p>
            {cancelError && (
              <div className="mb-3 text-xs text-center text-red-400 bg-red-500/10 rounded-xl px-3 py-2 border border-red-500/20">{cancelError}</div>
            )}
            <div className="flex gap-3">
              <button onClick={() => { setConfirmCancel(false); setCancelError(null); }} disabled={cancelling}
                className="flex-1 py-3 rounded-xl border border-white/10 bg-white/5 text-white/60 font-black text-xs uppercase tracking-widest hover:bg-white/10 active:scale-95 transition-all disabled:opacity-50">
                Keep Order
              </button>
              <button onClick={handleConfirmCancel} disabled={cancelling}
                className="flex-1 py-3 rounded-xl bg-rose-600 text-white font-black text-xs uppercase tracking-widest hover:bg-rose-500 active:scale-95 transition-all disabled:opacity-50 flex items-center justify-center gap-2">
                {cancelling ? <><div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Cancelling…</> : <>Yes, Cancel</>}
              </button>
            </div>
          </div>
        )}

        {cancelDone && !isCancelled && (
          <div className="text-center py-4 text-rose-400 font-black uppercase tracking-widest text-sm animate-pulse">
            ✅ Order Cancelled Successfully
          </div>
        )}

      </main>
    </div>
  );
}
