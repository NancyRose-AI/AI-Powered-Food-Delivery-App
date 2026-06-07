import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { apiClient } from '../../services/api';

export const getAdminOverview = createAsyncThunk('admin/overview', async () => {
  const res = await apiClient.get('/admin/overview');
  return res.data.data;
});

export const fetchOverview = getAdminOverview;

export const getAdminRevenue = createAsyncThunk('admin/revenue', async (days = 30) => {
  const res = await apiClient.get('/admin/revenue', { params: { days } });
  return res.data.data;
});

export const getAdminOrders = createAsyncThunk('admin/orders', async () => {
  const res = await apiClient.get('/admin/orders');
  return res.data.data;
});

export const getAdminUsers = createAsyncThunk('admin/users', async (days = 30) => {
  const res = await apiClient.get('/admin/users', { params: { days } });
  return res.data.data;
});

const adminSlice = createSlice({
  name: 'admin',
  initialState: {
    overview: null,
    revenue: null,
    orders: null,
    users: [],
    loading: false,
    error: null
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getAdminOverview.fulfilled, (state, action) => {
        state.loading = false;
        state.overview = action.payload;
      })
      .addCase(getAdminRevenue.fulfilled, (state, action) => {
        state.loading = false;
        state.revenue = action.payload;
      })
      .addCase(getAdminOrders.fulfilled, (state, action) => {
        state.loading = false;
        state.orders = action.payload;
      })
      .addCase(getAdminUsers.fulfilled, (state, action) => {
        state.loading = false;
        state.users = action.payload;
      })
      .addMatcher((action) => action.type.startsWith('admin/') && action.type.endsWith('/pending'), (state) => {
        state.loading = true;
        state.error = null;
      })
      .addMatcher((action) => action.type.startsWith('admin/') && action.type.endsWith('/rejected'), (state, action) => {
        state.loading = false;
        state.error = action.error || { message: 'Request failed' };
      });
  }
});

export default adminSlice.reducer;
