import { apiClient } from './api';

const BASE = '/payment-methods';

export const paymentMethodApi = {
  getPaymentMethods: () => apiClient.get(`${BASE}`),
  addPaymentMethod: (payload) => apiClient.post(`${BASE}`, payload),
  deletePaymentMethod: (id) => apiClient.delete(`${BASE}/${id}`),
  setDefaultPaymentMethod: (id) => apiClient.put(`${BASE}/default/${id}`)
};
