import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { userApi } from '../../services/api';

export const fetchProfile = createAsyncThunk('profile/get', async () => {
  const response = await userApi.profile();
  return response.data.data;
});

export const updateProfile = createAsyncThunk('profile/update', async (payload) => {
  const response = await userApi.updateProfile(payload);
  return response.data.data;
});

const profileSlice = createSlice({
  name: 'profile',
  initialState: { data: null, loading: false, error: null },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProfile.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchProfile.fulfilled, (state, action) => {
        state.data = action.payload;
        state.loading = false;
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.data = action.payload;
      });
  }
});

export default profileSlice.reducer;
