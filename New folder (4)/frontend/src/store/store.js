import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/auth/authSlice';
import uiReducer from '../features/ui/themeSlice';
import restaurantReducer from '../features/restaurant/restaurantSlice';
import cartReducer from '../features/cart/cartSlice';
import ordersReducer from '../features/orders/ordersSlice';
import couponReducer from '../features/coupon/couponSlice';
import profileReducer from '../features/profile/profileSlice';
import restaurantDashboardReducer from '../features/restaurant-dashboard/dashboardSlice';
import paymentsReducer from '../features/payments/paymentSlice';
import adminReducer from '../features/admin/adminSlice';
import locationReducer from '../features/ui/locationSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    ui: uiReducer,
    location: locationReducer,
    restaurant: restaurantReducer,
    cart: cartReducer,
    orders: ordersReducer,
    coupon: couponReducer,
    profile: profileReducer,
    restaurantDashboard: restaurantDashboardReducer,
    payments: paymentsReducer,
    admin: adminReducer
  }
});
