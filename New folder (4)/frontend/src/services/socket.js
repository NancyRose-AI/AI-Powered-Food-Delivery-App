import { io } from 'socket.io-client';

let socket = null;

const getSocketUrl = () => {
  if (import.meta.env.VITE_SOCKET_URL) return import.meta.env.VITE_SOCKET_URL;
  if (import.meta.env.PROD && typeof window !== 'undefined') return window.location.origin;
  return 'http://127.0.0.1:4000';
};

const getAuthToken = () => localStorage.getItem('accessToken');

export const SOCKET_EVENTS = {
  NOTIFICATION: 'notification',
  ORDER_STATUS: 'order-status-updated',
  DELIVERY_LOCATION: 'delivery-location-updated',
  ORDER_SNAPSHOT: 'order-tracking-snapshot',
  CHAT_MESSAGE: 'chat-message',
  CHAT_TYPING: 'chat-typing',
  CHAT_READ: 'chat-read',
  CHAT_ROOM_UPDATED: 'chat-room-updated',
  CHAT_ERROR: 'chat-error',
  RESTAURANT_NEW_ORDER: 'restaurant-new-order',
  RESTAURANT_ORDER_UPDATED: 'restaurant-order-updated',
  RESTAURANT_MENU: 'restaurant-menu-updated',
  RESTAURANT_INVENTORY: 'restaurant-inventory-updated',
  RESTAURANT_PROFILE: 'restaurant-profile-updated'
};

export const connectSocket = (userId) => {
  const token = getAuthToken();

  if (socket?.connected) {
    if (token) socket.auth = { token };
    if (userId) socket.emit('join', userId);
    return socket;
  }

  socket = io(getSocketUrl(), {
    transports: ['websocket', 'polling'],
    auth: { token: token || undefined },
    autoConnect: true
  });

  socket.on('connect', () => {
    if (userId) socket.emit('join', userId);
  });

  socket.on('connect_error', (err) => {
    console.warn('Socket connect error:', err.message);
  });

  return socket;
};

export const reconnectSocket = (userId) => {
  disconnectSocket();
  return connectSocket(userId);
};

export const trackOrder = (orderId) => {
  if (socket) socket.emit('track-order', orderId);
};

export const joinRestaurant = (restaurantId) => {
  if (socket) socket.emit('join-restaurant', restaurantId);
};

export const joinRestaurantPublic = (restaurantId) => {
  if (socket) socket.emit('join-restaurant-public', restaurantId);
};

export const joinChatRoom = (roomId) => {
  if (socket) socket.emit('join-chat-room', roomId);
};

export const sendChatMessage = (roomId, message) => {
  if (socket) socket.emit('send-chat-message', { roomId, message });
};

export const sendChatTyping = (roomId, isTyping) => {
  if (socket) socket.emit('chat-typing', { roomId, isTyping });
};

export const markChatRead = (roomId) => {
  if (socket) socket.emit('mark-chat-read', roomId);
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

export const getSocket = () => socket;
