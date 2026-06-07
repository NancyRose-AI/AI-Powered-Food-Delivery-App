import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { connectSocket, getSocket, SOCKET_EVENTS } from '../services/socket';
import {
  addRealtimeOrder,
  updateRealtimeOrder,
  fetchMenu,
  fetchInventory
} from '../features/restaurant-dashboard/dashboardSlice';

export const useRestaurantSocket = () => {
  const dispatch = useDispatch();
  const profile = useSelector((state) => state.restaurantDashboard.profile);
  const userId = useSelector((state) => state.auth.user?.id || state.auth.user?._id);

  useEffect(() => {
    if (!profile?._id) return undefined;

    const socket = connectSocket(userId);
    socket.emit('join-restaurant', profile._id);

    const onNewOrder = (payload) => {
      if (payload.order) {
        dispatch(addRealtimeOrder(payload.order));
        playOrderAlert();
      }
    };
    const onOrderUpdated = (payload) => {
      if (payload.order) dispatch(updateRealtimeOrder(payload.order));
    };
    const onMenuUpdated = () => dispatch(fetchMenu());
    const onInventoryUpdated = () => dispatch(fetchInventory());

    socket.on(SOCKET_EVENTS.RESTAURANT_NEW_ORDER, onNewOrder);
    socket.on(SOCKET_EVENTS.RESTAURANT_ORDER_UPDATED, onOrderUpdated);
    socket.on(SOCKET_EVENTS.RESTAURANT_MENU, onMenuUpdated);
    socket.on(SOCKET_EVENTS.RESTAURANT_INVENTORY, onInventoryUpdated);

    return () => {
      socket.off(SOCKET_EVENTS.RESTAURANT_NEW_ORDER, onNewOrder);
      socket.off(SOCKET_EVENTS.RESTAURANT_ORDER_UPDATED, onOrderUpdated);
      socket.off(SOCKET_EVENTS.RESTAURANT_MENU, onMenuUpdated);
      socket.off(SOCKET_EVENTS.RESTAURANT_INVENTORY, onInventoryUpdated);
    };
  }, [profile?._id, userId, dispatch]);
};

export const playOrderAlert = () => {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.frequency.value = 880;
    gain.gain.value = 0.1;
    osc.start();
    osc.stop(ctx.currentTime + 0.15);
  } catch {
    /* optional alert */
  }
};
