import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { restaurantApi } from '../../services/restaurantApi';

export const fetchProfile = createAsyncThunk('rd/profile', async () => {
  const res = await restaurantApi.getProfile();
  return res.data.data;
});

export const updateProfile = createAsyncThunk('rd/updateProfile', async (payload) => {
  const res = await restaurantApi.updateProfile(payload);
  return res.data.data;
});

export const fetchMenu = createAsyncThunk('rd/menu', async () => {
  const res = await restaurantApi.getMenu();
  return res.data.data;
});

export const createMenuItem = createAsyncThunk('rd/createMenu', async (payload) => {
  const res = await restaurantApi.createMenuItem(payload);
  return res.data.data;
});

export const updateMenuItem = createAsyncThunk('rd/updateMenu', async ({ id, data }) => {
  const res = await restaurantApi.updateMenuItem(id, data);
  return res.data.data;
});

export const deleteMenuItem = createAsyncThunk('rd/deleteMenu', async (id) => {
  await restaurantApi.deleteMenuItem(id);
  return id;
});

export const fetchOrders = createAsyncThunk('rd/orders', async (params) => {
  const res = await restaurantApi.getOrders(params);
  return res.data.data;
});

export const updateOrderStatus = createAsyncThunk('rd/orderStatus', async ({ id, status }) => {
  const res = await restaurantApi.updateOrderStatus(id, status);
  return res.data.data;
});

export const fetchRevenue = createAsyncThunk('rd/revenue', async (days = 30) => {
  const res = await restaurantApi.getRevenue(days);
  return res.data.data;
});

export const fetchSalesChart = createAsyncThunk('rd/salesChart', async (days = 7) => {
  const res = await restaurantApi.getSalesChart(days);
  return res.data.data;
});

export const fetchInventory = createAsyncThunk('rd/inventory', async () => {
  const res = await restaurantApi.getInventory();
  return res.data.data;
});

export const updateStock = createAsyncThunk('rd/stock', async ({ id, data }) => {
  const res = await restaurantApi.updateStock(id, data);
  return res.data.data;
});

const dashboardSlice = createSlice({
  name: 'restaurantDashboard',
  initialState: {
    profile: null,
    menu: [],
    orders: [],
    ordersPagination: {},
    revenue: null,
    salesChart: null,
    inventory: { items: [], summary: {} },
    loading: false,
    error: null
  },
  reducers: {
    addRealtimeOrder(state, action) {
      const exists = state.orders.find((o) => o._id === action.payload._id);
      if (!exists) state.orders = [action.payload, ...state.orders];
    },
    updateRealtimeOrder(state, action) {
      const idx = state.orders.findIndex((o) => o._id === action.payload._id);
      if (idx >= 0) state.orders[idx] = action.payload;
      else state.orders = [action.payload, ...state.orders];
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProfile.fulfilled, (state, action) => {
        state.profile = action.payload;
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.profile = action.payload;
      })
      .addCase(fetchMenu.fulfilled, (state, action) => {
        state.menu = action.payload;
      })
      .addCase(createMenuItem.fulfilled, (state, action) => {
        state.menu.push(action.payload);
      })
      .addCase(updateMenuItem.fulfilled, (state, action) => {
        const i = state.menu.findIndex((m) => m._id === action.payload._id);
        if (i >= 0) state.menu[i] = action.payload;
      })
      .addCase(deleteMenuItem.fulfilled, (state, action) => {
        state.menu = state.menu.filter((m) => m._id !== action.payload);
      })
      .addCase(fetchOrders.fulfilled, (state, action) => {
        state.orders = action.payload.orders;
        state.ordersPagination = { total: action.payload.total, pages: action.payload.pages };
      })
      .addCase(updateOrderStatus.fulfilled, (state, action) => {
        const i = state.orders.findIndex((o) => o._id === action.payload._id);
        if (i >= 0) state.orders[i] = action.payload;
      })
      .addCase(fetchRevenue.fulfilled, (state, action) => {
        state.revenue = action.payload;
      })
      .addCase(fetchSalesChart.fulfilled, (state, action) => {
        state.salesChart = action.payload;
      })
      .addCase(fetchInventory.fulfilled, (state, action) => {
        state.inventory = action.payload;
      })
      .addCase(updateStock.fulfilled, (state, action) => {
        const i = state.inventory.items.findIndex((item) => item._id === action.payload._id);
        if (i >= 0) state.inventory.items[i] = action.payload;
      });
  }
});

export const { addRealtimeOrder, updateRealtimeOrder } = dashboardSlice.actions;
export default dashboardSlice.reducer;
