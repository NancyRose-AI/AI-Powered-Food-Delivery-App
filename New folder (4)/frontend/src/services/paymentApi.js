import { apiClient } from './api';

const BASE = '/payments';

export const paymentApi = {
  initiateOrder: (payload) => apiClient.post(`${BASE}/orders/initiate`, payload),
  verifyOrder: (payload) => apiClient.post(`${BASE}/orders/verify`, payload),
  orderFailed: (payload) => apiClient.post(`${BASE}/orders/failed`, payload),
  refundOrder: (orderId, payload) => apiClient.post(`${BASE}/orders/${orderId}/refund`, payload),
  getLogs: (params) => apiClient.get(`${BASE}/logs`, { params }),
  getInvoices: (page = 1) => apiClient.get(`${BASE}/invoices`, { params: { page } }),
  getInvoice: (id) => apiClient.get(`${BASE}/invoices/${id}`),
  downloadInvoice: (id) => `${import.meta.env.VITE_API_URL || ''}/api${BASE}/invoices/${id}/download`,
  getPlans: () => apiClient.get(`${BASE}/subscriptions/plans`),
  getSubscriptions: () => apiClient.get(`${BASE}/subscriptions`),
  createSubscription: (planId) => apiClient.post(`${BASE}/subscriptions`, { planId }),
  verifySubscription: (payload) => apiClient.post(`${BASE}/subscriptions/verify`, payload),
  cancelSubscription: (id) => apiClient.post(`${BASE}/subscriptions/${id}/cancel`),
  getPaymentHistory: (status) => apiClient.get(`${BASE}/history${status && status !== 'all' ? `?status=${status}` : ''}`)
};
