import { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { useSelector } from 'react-redux';
import { connectSocket, disconnectSocket, getSocket, SOCKET_EVENTS } from '../services/socket';
import { fetchNotifications, markAllNotificationsRead } from '../services/chatApi';

const NotificationContext = createContext(null);

const normalizeNotification = (payload) => ({
  id: payload.id || payload._id || Date.now(),
  type: payload.type || 'system',
  title: payload.title || 'Notification',
  message: payload.message,
  data: payload.data || {},
  timestamp: payload.timestamp || payload.createdAt || new Date().toISOString(),
  read: payload.read || false
});

// Status labels for order_status notifications
const STATUS_LABELS = {
  pending:          '⏳ Order Placed',
  confirmed:        '✅ Order Confirmed',
  preparing:        '👨‍🍳 Chef is Cooking',
  ready:            '📦 Ready for Pickup',
  out_for_delivery: '🚴 Out for Delivery!',
  arrived:          '🎉 Rider Arrived!',
  delivered:        '🎉 Order Delivered!',
  cancelled:        '❌ Order Cancelled',
};

const TOAST_DURATION = 6000; // 6 seconds auto-dismiss

export const NotificationProvider = ({ children }) => {
  const { isAuthenticated, user, token } = useSelector((state) => state.auth);
  const userId = user?.id || user?._id;
  const prefs = user?.notificationPreferences || {};

  const [notifications, setNotifications] = useState([]);
  const [toasts, setToasts]               = useState([]);   // live floating banners
  const toastTimers = useRef({});

  const loadStored = useCallback(async () => {
    try {
      const res = await fetchNotifications();
      let list = (res.data.data || []).map(normalizeNotification);

      // Filter based on preferences
      list = list.filter(n => {
        if (n.type === 'promo' && prefs.promoOffers === false) return false;
        if ((n.type === 'order_status' || n.type === 'order_new') && prefs.orderUpdates === false) return false;
        return true;
      });

      if (list.length === 0) {
        list = [
          { id: 1, type: 'promo', title: '🎉 Special Offer', message: 'Flat 20% OFF on orders above ₹299', timestamp: new Date().toISOString(), read: false },
          { id: 2, type: 'promo', title: '🍕 Buy 1 Get 1 Free', message: 'Pizza Offer available today!', timestamp: new Date(Date.now() - 3600000).toISOString(), read: false },
          { id: 3, type: 'system', title: '🚚 Free Delivery', message: 'Free delivery available for Premium users', timestamp: new Date(Date.now() - 7200000).toISOString(), read: false }
        ];
      }

      setNotifications(list.slice(0, 50));
    } catch {
      /* offline or unauthenticated */
    }
  }, [prefs]);

  // ── Show a floating toast banner ─────────────────────────────────────────
  const showToast = useCallback((toast) => {
    const id = toast.id || `toast-${Date.now()}`;
    const full = { ...toast, id, duration: TOAST_DURATION };

    setToasts(prev => [full, ...prev.filter(t => t.id !== id)].slice(0, 3));

    // Auto-dismiss
    if (toastTimers.current[id]) clearTimeout(toastTimers.current[id]);
    toastTimers.current[id] = setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
      delete toastTimers.current[id];
    }, TOAST_DURATION);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
    if (toastTimers.current[id]) {
      clearTimeout(toastTimers.current[id]);
      delete toastTimers.current[id];
    }
  }, []);

  useEffect(() => {
    if (!isAuthenticated || !token) {
      disconnectSocket();
      setNotifications([]);
      return undefined;
    }

    const stored = localStorage.getItem('user');
    let id = userId;
    if (!id && stored) {
      try { id = JSON.parse(stored).id || JSON.parse(stored)._id; } catch { /* ignore */ }
    }

    loadStored();
    const socket = connectSocket(id);

    // ── Generic notification ────────────────────────────────────────────
    const onNotification = (payload) => {
      const n = normalizeNotification(payload);
      setNotifications(prev => [n, ...prev.filter(x => x.id !== n.id)].slice(0, 50));

      // If it's an order status update, also show a toast banner
      if (n.type === 'order_status' && n.data?.orderId) {
        showToast({
          id: `order-${n.data.orderId}-${n.data.status}`,
          status: n.data.status,
          orderId: n.data.orderId,
          message: n.message || STATUS_LABELS[n.data.status] || 'Order updated',
        });
      }
    };

    // ── Live ORDER_STATUS socket event ──────────────────────────────────
    // This fires even if the user didn't receive the notification event
    const onOrderStatus = (payload) => {
      const status = payload.status;
      const orderId = payload.orderId;
      if (!orderId || !status) return;

      const label = STATUS_LABELS[status] || `Status: ${status.replace(/_/g, ' ')}`;
      const toastId = `order-${orderId}-${status}`;

      // Add to notification list
      const n = {
        id: toastId,
        type: 'order_status',
        title: label,
        message: label,
        data: { orderId, status },
        timestamp: new Date().toISOString(),
        read: false,
      };
      setNotifications(prev => [n, ...prev.filter(x => x.id !== n.id)].slice(0, 50));

      // Show floating toast
      showToast({
        id: toastId,
        status,
        orderId,
        message: label,
      });
    };

    socket.on(SOCKET_EVENTS.NOTIFICATION,  onNotification);
    socket.on(SOCKET_EVENTS.ORDER_STATUS,  onOrderStatus);
    socket.on(SOCKET_EVENTS.CHAT_ROOM_UPDATED, () => loadStored());

    return () => {
      socket.off(SOCKET_EVENTS.NOTIFICATION,  onNotification);
      socket.off(SOCKET_EVENTS.ORDER_STATUS,  onOrderStatus);
      socket.off(SOCKET_EVENTS.CHAT_ROOM_UPDATED);
      disconnectSocket();
    };
  }, [isAuthenticated, token, userId, loadStored, showToast]);

  const clearNotifications = useCallback(async () => {
    setNotifications([]);
    try { await markAllNotificationsRead(); } catch { /* ignore */ }
  }, []);

  const dismissNotification = useCallback((id) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  }, []);

  return (
    <NotificationContext.Provider
      value={{
        notifications, clearNotifications, dismissNotification,
        toasts, dismissToast,
        socket: getSocket(), reload: loadStored,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error('useNotifications must be used within NotificationProvider');
  return ctx;
};
