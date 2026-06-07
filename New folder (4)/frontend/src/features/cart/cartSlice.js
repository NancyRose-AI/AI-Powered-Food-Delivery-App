import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { apiClient } from '../../services/api';

// ... (previous lines)

export const getCart = createAsyncThunk('cart/get', async () => {
  try {
    const response = await apiClient.get('/user/cart');
    console.log('[DEBUG] getCart API response:', response.data);
    return response.data.data || null;
  } catch (error) {
    console.error('[DEBUG] getCart API error:', error);
    throw error;
  }
});

export const addToCart = createAsyncThunk('cart/add', async ({ foodId, quantity, restaurantId, specialInstructions }, thunkAPI) => {
  try {
    const response = await apiClient.post('/user/cart/add', { foodId, quantity, restaurantId, specialInstructions });
    return response.data.data;
  } catch (error) {
    const msg = error.response?.data?.message || error.message || 'Failed to add to cart';
    return thunkAPI.rejectWithValue(msg);
  }
});

export const removeFromCart = createAsyncThunk('cart/remove', async (foodId) => {
  const response = await apiClient.post('/user/cart/remove', { foodId });
  return response.data.data || null;
});

export const updateCartItem = createAsyncThunk('cart/update', async ({ foodId, quantity }) => {
  const response = await apiClient.post('/user/cart/update', { foodId, quantity });
  return response.data.data;
});

export const clearCart = createAsyncThunk('cart/clear', async () => {
  await apiClient.post('/user/cart/clear');
  return null;
});

export const updateWeather = createAsyncThunk('cart/updateWeather', async (weather) => {
  const response = await apiClient.post('/user/cart/weather', { weather });
  return response.data.data;
});

const recalculateTotals = (state) => {
    state.subtotal = state.items.reduce((sum, item) => sum + (item.price * (item.quantity || item.qty || 1)), 0);
    state.deliveryFee = state.items.length > 0 ? (state.deliveryFee !== 0 ? state.deliveryFee : 30) : 0;
    state.tax = Math.round(state.subtotal * 0.05);
    const platformFee = state.items.length > 0 ? 5 : 0;
    const totalDiscount = (state.walletDiscount || 0) + (state.loyaltyDiscount || 0) + (state.couponDiscount || 0) + (state.pointsDiscount || 0);
    state.total = Math.max(0, state.subtotal + state.deliveryFee + state.tax + platformFee - totalDiscount);
};

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    items: [],
    subtotal: 0,
    deliveryFee: 0,
    discount: 0,
    walletDiscount: 0,
    loyaltyDiscount: 0,
    tax: 0,
    total: 0,
    couponCode: null,
    restaurantId: null,
    loading: false,
    error: null,
    weather: 'Clear',
    weatherSurcharge: 0
  },
  reducers: {
    setCart: (state, action) => {
      const cart = action.payload;
      state.items = cart?.items || [];
      state.deliveryFee = cart?.deliveryFee || 0;
      state.weather = cart?.weather || 'Clear';
      state.weatherSurcharge = cart?.weatherSurcharge || 0;
      state.couponCode = cart?.couponCode || null;
      state.couponDiscount = cart?.couponDiscount || 0;
      state.pointsDiscount = cart?.pointsDiscount || 0;
      state.restaurantId = cart?.restaurantId || null;
      recalculateTotals(state);
    },
    applyWalletDiscount: (state, action) => {
        state.walletDiscount = action.payload;
        recalculateTotals(state);
    },
    applyLoyaltyDiscount: (state, action) => {
        state.loyaltyDiscount = action.payload;
        recalculateTotals(state);
    },
    applyCouponDiscount: (state, action) => {
        state.couponDiscount = action.payload.discount;
        state.couponCode = action.payload.code;
        recalculateTotals(state);
    },
    applyPointsDiscount: (state, action) => {
        state.pointsDiscount = action.payload;
        recalculateTotals(state);
    },
    syncAddToCart: (state, action) => {
        const { foodId, restaurantId, name, price, image } = action.payload;
        const existingItem = state.items.find(i => 
            String(i.foodId?._id || i.foodId || i._id) === String(foodId?._id || foodId || action.payload._id)
        );
        if (existingItem) {
            existingItem.quantity = (existingItem.quantity || existingItem.qty || 0) + 1;
        } else {
            state.items.push({ foodId, restaurantId, name, price, image, quantity: 1 });
        }
        recalculateTotals(state);
    },
    syncUpdateCart: (state, action) => {
        const { foodId, quantity } = action.payload;
        const item = state.items.find(i => 
            String(i.foodId?._id || i.foodId || i._id) === String(foodId?._id || foodId || action.payload._id)
        );
        if (item) item.quantity = quantity;
        recalculateTotals(state);
    },
    syncRemoveFromCart: (state, action) => {
        const { foodId } = action.payload;
        state.items = state.items.filter(i => 
            String(i.foodId?._id || i.foodId || i._id) !== String(foodId?._id || foodId || action.payload._id)
        );
        recalculateTotals(state);
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(getCart.pending, (state) => {
        state.loading = true;
      })
      .addCase(getCart.fulfilled, (state, action) => {
        const cart = action.payload;
        console.log('[DEBUG] Cart data in fulfilled:', cart);
        state.items = cart?.items || [];
        state.deliveryFee = cart?.deliveryFee || 0;
        state.weather = cart?.weather || 'Clear';
        state.weatherSurcharge = cart?.weatherSurcharge || 0;
        state.couponCode = cart?.couponCode || null;
        state.restaurantId = cart?.restaurantId || null;
        state.loading = false;
        recalculateTotals(state);
      })
      .addCase(addToCart.fulfilled, (state, action) => {
        const cart = action.payload;
        if(cart) {
           state.items = cart.items;
           state.deliveryFee = cart.deliveryFee;
           state.weather = cart.weather || 'Clear';
           state.weatherSurcharge = cart.weatherSurcharge || 0;
        }
        recalculateTotals(state);
      })
      .addCase(removeFromCart.fulfilled, (state, action) => {
        const cart = action.payload;
        if (cart) {
           state.items = cart.items;
           state.deliveryFee = cart.deliveryFee;
           state.weather = cart.weather || 'Clear';
           state.weatherSurcharge = cart.weatherSurcharge || 0;
        } else {
           state.items = [];
           state.deliveryFee = 0;
           state.weather = 'Clear';
           state.weatherSurcharge = 0;
        }
        recalculateTotals(state);
      })
      .addCase(updateCartItem.fulfilled, (state, action) => {
        const cart = action.payload;
        if(cart) {
           state.items = cart.items;
           state.deliveryFee = cart.deliveryFee;
           state.weather = cart.weather || 'Clear';
           state.weatherSurcharge = cart.weatherSurcharge || 0;
        }
        recalculateTotals(state);
      })
      .addCase(clearCart.fulfilled, (state) => {
        state.items = [];
        state.restaurantId = null;
        state.couponCode = null;
        state.walletDiscount = 0;
        state.loyaltyDiscount = 0;
        state.couponDiscount = 0;
        state.pointsDiscount = 0;
        state.weather = 'Clear';
        state.weatherSurcharge = 0;
        recalculateTotals(state);
      })
      .addCase(updateWeather.fulfilled, (state, action) => {
        const cart = action.payload;
        if (cart) {
          state.items = cart.items;
          state.deliveryFee = cart.deliveryFee;
          state.weather = cart.weather || 'Clear';
          state.weatherSurcharge = cart.weatherSurcharge || 0;
        }
        recalculateTotals(state);
      });
  }
});

export const { setCart, syncAddToCart, syncUpdateCart, syncRemoveFromCart, applyWalletDiscount, applyLoyaltyDiscount, applyCouponDiscount, applyPointsDiscount } = cartSlice.actions;
export default cartSlice.reducer;
