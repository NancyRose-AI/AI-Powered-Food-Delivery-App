import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { apiClient } from '../../services/api';

const API_BASE = '/user';

export const updateProfile = createAsyncThunk('auth/updateProfile', async (userData) => {
    const response = await apiClient.put(`${API_BASE}/profile`, userData);
    return response.data.data;
});

export const refreshUser = createAsyncThunk('auth/refreshUser', async () => {
    const response = await apiClient.get(`${API_BASE}/profile`);
    return response.data.data;
});

const loadStoredUser = () => {
  try {
    return JSON.parse(localStorage.getItem('user') || 'null');
  } catch {
    return null;
  }
};

const storedUser = loadStoredUser();

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: storedUser,
    roles: storedUser?.roles || [],
    isAuthenticated: Boolean(localStorage.getItem('accessToken')),
    token: localStorage.getItem('accessToken'),
    status: 'idle',
    error: null
  },
  reducers: {
    setCredentials(state, action) {
      state.user = action.payload.user;
      state.roles = action.payload.user?.roles || [];
      state.token = action.payload.token || action.payload.accessToken;
      state.isAuthenticated = true;
      state.error = null;
      localStorage.setItem('accessToken', state.token);
      if (action.payload.refreshToken) {
        localStorage.setItem('refreshToken', action.payload.refreshToken);
      }
      localStorage.setItem('user', JSON.stringify(state.user));
    },
    logout(state) {
      state.user = null;
      state.roles = [];
      state.token = null;
      state.isAuthenticated = false;
      state.status = 'idle';
      state.error = null;
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user');
    },
    setAuthError(state, action) {
      state.error = action.payload;
    },
    updatePreferences(state, action) {
      if (state.user) {
        state.user.notificationPreferences = action.payload;
        localStorage.setItem('user', JSON.stringify(state.user));
      }
    }
  },
  extraReducers: (builder) => {
    builder.addCase(updateProfile.fulfilled, (state, action) => {
      state.user = action.payload;
      localStorage.setItem('user', JSON.stringify(state.user));
    });
    builder.addCase(refreshUser.fulfilled, (state, action) => {
      state.user = action.payload;
      localStorage.setItem('user', JSON.stringify(state.user));
    });
  }
});

export const { setCredentials, logout, setAuthError, updatePreferences } = authSlice.actions;
export default authSlice.reducer;
