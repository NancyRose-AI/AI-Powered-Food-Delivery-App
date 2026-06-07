import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { apiClient } from '../../services/api';

export const listRestaurants = createAsyncThunk('restaurant/list', async ({ page = 1, limit = 10 }, thunkAPI) => {
  try {
    const response = await apiClient.get(`/user/restaurants?page=${page}&limit=${limit}`);
    return response.data.data;
  } catch (error) {
    const msg = error.message || error.response?.data?.message || 'Failed to fetch restaurants';
    return thunkAPI.rejectWithValue(msg);
  }
});

export const searchRestaurants = createAsyncThunk('restaurant/search', async (query, thunkAPI) => {
  try {
    const response = await apiClient.get(`/user/restaurants/search?q=${query}`);
    return response.data.data;
  } catch (error) {
    const msg = error.message || error.response?.data?.message || 'Failed to search restaurants';
    return thunkAPI.rejectWithValue(msg);
  }
});

export const globalSearch = createAsyncThunk('restaurant/global-search', async (query, thunkAPI) => {
  try {
    const response = await apiClient.get(`/user/search?q=${query}`);
    return response.data.data;
  } catch (error) {
    const msg = error.message || error.response?.data?.message || 'Global search failed';
    return thunkAPI.rejectWithValue(msg);
  }
});

export const getRestaurantDetails = createAsyncThunk('restaurant/details', async (restaurantId, thunkAPI) => {
  try {
    const response = await apiClient.get(`/user/restaurants/${restaurantId}`);
    return response.data.data;
  } catch (error) {
    const msg = error.message || error.response?.data?.message || 'Failed to fetch restaurant details';
    return thunkAPI.rejectWithValue(msg);
  }
});

export const searchFoods = createAsyncThunk('restaurant/search-foods', async ({ query, restaurantId = null }, thunkAPI) => {
  try {
    const url = restaurantId ? `/user/foods/search?q=${query}&restaurantId=${restaurantId}` : `/user/foods/search?q=${query}`;
    const response = await apiClient.get(url);
    return response.data.data;
  } catch (error) {
    const msg = error.message || error.response?.data?.message || 'Failed to search foods';
    return thunkAPI.rejectWithValue(msg);
  }
});

export const getAIRecommendations = createAsyncThunk('restaurant/recommendations', async (_, thunkAPI) => {
  try {
    const response = await apiClient.get(`/user/recommendations`);
    return response.data.data;
  } catch (error) {
    const msg = error.message || error.response?.data?.message || 'Failed to fetch AI recommendations';
    return thunkAPI.rejectWithValue(msg);
  }
});

export const getFoodDetails = createAsyncThunk('restaurant/food-details', async (foodId, thunkAPI) => {
  try {
    const response = await apiClient.get(`/user/foods/${foodId}`);
    return response.data.data;
  } catch (error) {
    const msg = error.message || error.response?.data?.message || 'Failed to fetch food details';
    return thunkAPI.rejectWithValue(msg);
  }
});

const restaurantSlice = createSlice({
  name: 'restaurant',
  initialState: {
    restaurants: [],
    currentRestaurant: null,
    currentFood: null,
    foods: [],
    searchResults: [],
    recommendations: [],
    loading: false,
    error: null,
    pagination: { page: 1, limit: 10, total: 0, pages: 0 }
  },
  extraReducers: (builder) => {
    builder
      .addCase(listRestaurants.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(listRestaurants.fulfilled, (state, action) => {
        state.restaurants = action.payload?.restaurants || [];
        state.pagination = { 
          page: action.payload?.page || 1, 
          limit: action.payload?.limit || 10, 
          total: action.payload?.total || 0, 
          pages: action.payload?.totalPages || 0 
        };
        state.loading = false;
        state.error = null;
      })
      .addCase(listRestaurants.rejected, (state, action) => {
        state.error = action.payload || action.error.message || 'Failed to fetch restaurants';
        state.loading = false;
      })
      .addCase(searchRestaurants.fulfilled, (state, action) => {
        state.searchResults = action.payload || [];
      })
      .addCase(globalSearch.fulfilled, (state, action) => {
        state.searchResults = action.payload || { restaurants: [], foods: [] };
      })
      .addCase(getRestaurantDetails.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getRestaurantDetails.fulfilled, (state, action) => {
        state.currentRestaurant = action.payload;
        state.loading = false;
        state.error = null;
      })
      .addCase(getRestaurantDetails.rejected, (state, action) => {
        state.error = action.payload || action.error.message || 'Failed to fetch restaurant details';
        state.loading = false;
      })
      .addCase(searchFoods.pending, (state) => {
        state.loading = true;
        state.searchResults = [];
      })
      .addCase(searchFoods.fulfilled, (state, action) => {
        state.searchResults = action.payload || [];
        state.loading = false;
      })
      .addCase(searchFoods.rejected, (state) => {
        state.loading = false;
        state.searchResults = [];
      })
      .addCase(getAIRecommendations.fulfilled, (state, action) => {
        state.recommendations = action.payload;
      })
      .addCase(getFoodDetails.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getFoodDetails.fulfilled, (state, action) => {
        state.currentFood = action.payload;
        state.loading = false;
        state.error = null;
      })
      .addCase(getFoodDetails.rejected, (state, action) => {
        state.error = action.payload || action.error.message || 'Failed to fetch food details';
        state.loading = false;
      });
  }
});

export default restaurantSlice.reducer;

