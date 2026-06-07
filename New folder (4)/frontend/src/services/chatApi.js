import { apiClient } from './api';

export const fetchChatRooms = () => apiClient.get('/user/chat/rooms');

export const fetchChatMessages = (roomId, params) =>
  apiClient.get(`/user/chat/rooms/${roomId}/messages`, { params });

export const startRestaurantChat = (restaurantId) =>
  apiClient.post('/user/chat/rooms/restaurant', { restaurantId });

export const startOrderChat = (orderId) => apiClient.post('/user/chat/rooms/order', { orderId });

export const fetchNotifications = () => apiClient.get('/user/notifications');

export const markAllNotificationsRead = () => apiClient.post('/user/notifications/read-all');
