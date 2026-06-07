import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const API_BASE = '/api/user';

export const createOrder = createAsyncThunk('order/create', async ({ deliveryAddress, notes, paymentMethod, couponCode }) => {
  const response = await axios.post(`${API_BASE}/orders`, { deliveryAddress, notes, paymentMethod, couponCode });
  return response.data.data;
});

export const getOrderHistory = createAsyncThunk('order/history', async ({ page = 1, limit = 10 }) => {
  const response = await axios.get(`${API_BASE}/orders?page=${page}&limit=${limit}`);
  return response.data.data;
});

export const getOrderDetails = createAsyncThunk('order/details', async (orderId) => {
  const response = await axios.get(`${API_BASE}/orders/${orderId}`);
  return response.data.data;
});

export const rateOrder = createAsyncThunk('order/rate', async ({ orderId, rating, review }) => {
  const response = await axios.post(`${API_BASE}/orders/${orderId}/rate`, { rating, review });
  return response.data.data;
});

export const verifyPayment = createAsyncThunk('order/verify-payment', async ({ orderId, razorpayOrderId, razorpayPaymentId, razorpaySignature }) => {
  const response = await axios.post('/api/payments/orders/verify', {
    orderId,
    razorpayOrderId,
    razorpayPaymentId,
    razorpaySignature
  });
  return response.data.data;
});

export const getOrderStats = createAsyncThunk('order/stats', async () => {
  const response = await axios.get('/api/user/orders/stats');
  return response.data.data;
});

const ordersSlice = createSlice({
  name: 'orders',
  initialState: {
    currentOrder: null,
    orderHistory: [],
    selectedOrder: null,
    loading: false,
    error: null,
    pagination: { page: 1, limit: 10, total: 0, pages: 0 },
    paymentVerified: false,
    stats: { total: 0, delivered: 0, cancelled: 0 }
  },
  extraReducers: (builder) => {
    builder
      .addCase(createOrder.pending, (state) => {
        state.loading = true;
      })
      .addCase(createOrder.fulfilled, (state, action) => {
        state.currentOrder = action.payload.order || action.payload;
        state.loading = false;
      })
      .addCase(createOrder.rejected, (state, action) => {
        state.error = action.error.message;
        state.loading = false;
      })
      .addCase(getOrderHistory.fulfilled, (state, action) => {
        state.orderHistory = action.payload.orders;
        state.pagination = action.payload;
      })
      .addCase(getOrderDetails.fulfilled, (state, action) => {
        state.selectedOrder = action.payload;
      })
      .addCase(rateOrder.fulfilled, (state, action) => {
        state.selectedOrder = action.payload;
      })
      .addCase(verifyPayment.fulfilled, (state, action) => {
        state.paymentVerified = true;
        state.currentOrder = action.payload.order || action.payload;
      })
      .addCase(getOrderStats.fulfilled, (state, action) => {
        state.stats = action.payload;
      });
  }
});

export default ordersSlice.reducer;
