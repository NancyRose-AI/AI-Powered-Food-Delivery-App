import { apiClient } from './api';

const BASE = '/restaurant';

export const restaurantApi = {
  getProfile: () => apiClient.get(`${BASE}/profile`),
  updateProfile: (data) => apiClient.put(`${BASE}/profile`, data),
  getMenu: () => apiClient.get(`${BASE}/menu`),
  createMenuItem: (data) => apiClient.post(`${BASE}/menu`, data),
  updateMenuItem: (id, data) => apiClient.put(`${BASE}/menu/${id}`, data),
  deleteMenuItem: (id) => apiClient.delete(`${BASE}/menu/${id}`),
  getOrders: (params) => apiClient.get(`${BASE}/orders`, { params }),
  getOrder: (id) => apiClient.get(`${BASE}/orders/${id}`),
  updateOrderStatus: (id, status) => apiClient.patch(`${BASE}/orders/${id}/status`, { status }),
  getRevenue: (days) => apiClient.get(`${BASE}/analytics/revenue`, { params: { days } }),
  getSalesChart: (days) => apiClient.get(`${BASE}/analytics/sales`, { params: { days } }),
  getInventory: () => apiClient.get(`${BASE}/inventory`),
  updateStock: (id, data) => apiClient.patch(`${BASE}/inventory/${id}`, data)
};
