import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { userApi } from '../../services/api';

export const fetchCoupons = createAsyncThunk('coupon/list', async () => {
  const response = await userApi.coupons();
  return response.data.data;
});

export const applyCoupon = createAsyncThunk('coupon/apply', async (code, { rejectWithValue }) => {
  try {
    const response = await userApi.applyCoupon(code);
    return response.data.data;
  } catch (err) {
    return rejectWithValue(err.message || 'Invalid coupon');
  }
});

export const removeCoupon = createAsyncThunk('coupon/remove', async () => {
  const response = await userApi.removeCoupon();
  return response.data.data;
});

const couponSlice = createSlice({
  name: 'coupon',
  initialState: { list: [], error: null, applied: null },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCoupons.fulfilled, (state, action) => {
        state.list = action.payload;
      })
      .addCase(applyCoupon.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(applyCoupon.fulfilled, (state) => {
        state.error = null;
        state.applied = true;
      });
  }
});

export default couponSlice.reducer;
