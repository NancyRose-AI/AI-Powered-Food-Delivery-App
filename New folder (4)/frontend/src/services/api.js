import axios from 'axios';

const attachAuth = (config) => {
  const token = localStorage.getItem('accessToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
};

axios.interceptors.request.use(attachAuth);

export const apiClient = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' }
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

const responseInterceptorSuccess = (response) => response;

const createResponseInterceptorError = (clientInstance) => async (error) => {
  const original = error.config;
  if (!original) return Promise.reject(error);

  // Automatic retry logic for GET requests on network or 5xx server errors
  original._retryCount = original._retryCount || 0;
  const MAX_RETRIES = 3;
  const RETRY_DELAY_MS = 2000;

  const isNetworkOrServerError = !error.response || (error.response.status >= 500 && error.response.status <= 599);

  if (original.method === 'get' && isNetworkOrServerError && original._retryCount < MAX_RETRIES) {
    original._retryCount += 1;
    console.warn(`Request to ${original.url} failed. Retrying (${original._retryCount}/${MAX_RETRIES}) in ${RETRY_DELAY_MS}ms...`);
    await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
    return clientInstance(original);
  }

  const refreshToken = localStorage.getItem('refreshToken');

  if (error.response?.status === 401 && refreshToken && !original._authRetry) {
    original._authRetry = true;
    try {
      const res = await axios.post('/api/auth/refresh-token', { refreshToken });
      const { accessToken, refreshToken: nextRefreshToken } = res.data;
      localStorage.setItem('accessToken', accessToken);
      if (nextRefreshToken) localStorage.setItem('refreshToken', nextRefreshToken);
      original.headers.Authorization = `Bearer ${accessToken}`;
      return clientInstance(original);
    } catch {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user');
    }
  }

  return Promise.reject(error.response?.data || error);
};

axios.interceptors.response.use(responseInterceptorSuccess, createResponseInterceptorError(axios));
apiClient.interceptors.response.use(responseInterceptorSuccess, createResponseInterceptorError(apiClient));



export const userApi = {
  restaurants: (page = 1, limit = 10) => apiClient.get(`/user/restaurants?page=${page}&limit=${limit}`),
  searchRestaurants: (q) => apiClient.get(`/user/restaurants/search?q=${encodeURIComponent(q)}`),
  restaurantDetails: (id) => apiClient.get(`/user/restaurants/${id}`),
  searchFoods: (q, restaurantId) => {
    const params = new URLSearchParams({ q });
    if (restaurantId) params.append('restaurantId', restaurantId);
    return apiClient.get(`/user/foods/search?${params}`);
  },
  recommendations: () => apiClient.get('/user/recommendations'),
  cart: () => apiClient.get('/user/cart'),
  addToCart: (payload) => apiClient.post('/user/cart/add', payload),
  removeFromCart: (foodId) => apiClient.post('/user/cart/remove', { foodId }),
  updateCart: (foodId, quantity) => apiClient.post('/user/cart/update', { foodId, quantity }),
  applyCoupon: (code) => apiClient.post('/user/cart/apply-coupon', { code }),
  removeCoupon: () => apiClient.post('/user/cart/remove-coupon'),
  coupons: () => apiClient.get('/user/coupons'),
  createOrder: (payload) => apiClient.post('/user/orders', payload),
  verifyPayment: (payload) => apiClient.post('/user/orders/verify-payment', payload),
  orderHistory: (page = 1) => apiClient.get(`/user/orders?page=${page}&limit=10`),
  orderDetails: (id) => apiClient.get(`/user/orders/${id}`),
  rateOrder: (id, rating, review) => apiClient.post(`/user/orders/${id}/rate`, { rating, review }),
  wishlist: () => apiClient.get('/user/wishlist'),
  addRestaurantWishlist: (restaurantId) => apiClient.post('/user/wishlist/restaurant/add', { restaurantId }),
  removeRestaurantWishlist: (restaurantId) => apiClient.post('/user/wishlist/restaurant/remove', { restaurantId }),
  addFoodWishlist: (foodId) => apiClient.post('/user/wishlist/food/add', { foodId }),
  removeFoodWishlist: (foodId) => apiClient.post('/user/wishlist/food/remove', { foodId }),
  profile: () => apiClient.get('/user/profile'),
  updateProfile: (payload) => apiClient.put('/user/profile', payload),
  updateCurrentAddress: (payload) => apiClient.put('/user/profile/address', payload),
  createSupportTicket: (payload) => apiClient.post('/user/support/tickets', payload),
  listSupportTickets: () => apiClient.get('/user/support/tickets')
};
