import { Routes, Route, Navigate } from 'react-router-dom';
import MobileShell from '../components/app/MobileShell';
import SplashScreen from '../screens/SplashScreen';
import OnboardingScreen from '../screens/OnboardingScreen';
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import HomeScreen from '../screens/HomeScreen';
import CategoryListingScreen from '../screens/CategoryListingScreen';
import FoodDetailsScreen from '../screens/FoodDetailsScreen';
import RestaurantListScreen from '../screens/RestaurantListScreen';
import RestaurantDetailScreen from '../screens/RestaurantDetailScreen';
import FoodMenuScreen from '../screens/FoodMenuScreen';
import CartScreen from '../screens/CartScreen';
import CheckoutScreen from '../screens/CheckoutScreen';
import OrderTrackingScreen from '../screens/OrderTrackingScreen';
import ProfileScreen from '../screens/ProfileScreen';
import EditProfileScreen from '../screens/EditProfileScreen';
import PreferencesScreen from '../screens/PreferencesScreen';
import AddressesScreen from '../screens/AddressesScreen';
import OffersScreen from '../screens/OffersScreen';
import HelpSupportScreen from '../screens/HelpSupportScreen';
import AdminDashboard from '../pages/admin/AdminDashboard';
import ChatPage from '../pages/ChatPage';
import DashboardPage from '../pages/DashboardPage';
import OrderHistoryPage from '../pages/OrderHistoryPage';
import SearchPage from '../pages/SearchPage';
import AboutUsPage from '../pages/legal/AboutUsPage';
import ContactUsPage from '../pages/legal/ContactUsPage';
import PrivacyPolicyPage from '../pages/legal/PrivacyPolicyPage';
import TermsConditionsPage from '../pages/legal/TermsConditionsPage';
import FAQPage from '../pages/legal/FAQPage';
import CareersPage from '../pages/legal/CareersPage';

import ForYouPage from '../pages/ForYouPage';
import AiFeaturePage from '../pages/ai/AiFeaturePage';
import SubscriptionsPage from '../pages/payments/SubscriptionsPage';
import PaymentLogsPage from '../pages/payments/PaymentLogsPage';
import InvoicesPage from '../pages/payments/InvoicesPage';
import WalletPage from '../pages/payments/WalletPage';
import PaymentHistoryPage from '../pages/payments/PaymentHistoryPage';
import RestaurantLayout from '../components/restaurant-dashboard/RestaurantLayout';
import RestaurantOverviewPage from '../pages/restaurant/OverviewPage';
import RestaurantOrdersPage from '../pages/restaurant/OrdersPage';
import RestaurantMenuPage from '../pages/restaurant/MenuPage';
import RestaurantInventoryPage from '../pages/restaurant/InventoryPage';
import RestaurantProfilePage from '../pages/restaurant/RestaurantProfilePage';
import ProtectedRoute from './ProtectedRoute';
import AdminRoute from './AdminRoute';
import RestaurantRoute from './RestaurantRoute';

const AppRoutes = () => (
  <Routes>
    <Route element={<MobileShell />}>
      <Route path="/" element={<Navigate replace to="/splash" />} />
      <Route path="/splash" element={<SplashScreen />} />
      <Route path="/onboarding" element={<OnboardingScreen />} />
      <Route path="/login" element={<LoginScreen />} />
      <Route path="/register" element={<RegisterScreen />} />

      <Route path="/home" element={<HomeScreen />} />
      <Route path="/category/:category" element={<CategoryListingScreen />} />
      <Route path="/food/:foodId" element={<FoodDetailsScreen />} />
      <Route path="/restaurants" element={<RestaurantListScreen />} />
      <Route path="/restaurants/:id" element={<RestaurantDetailScreen />} />
      <Route path="/restaurants/:id/menu" element={<FoodMenuScreen />} />
      <Route path="/cart" element={<CartScreen />} />
      <Route path="/checkout" element={<ProtectedRoute><CheckoutScreen /></ProtectedRoute>} />
      <Route path="/track/:orderId" element={<ProtectedRoute><OrderTrackingScreen /></ProtectedRoute>} />
      <Route path="/profile" element={<ProtectedRoute><ProfileScreen /></ProtectedRoute>} />
      <Route path="/edit-profile" element={<ProtectedRoute><EditProfileScreen /></ProtectedRoute>} />
      {/* <Route path="/preferences" element={<ProtectedRoute><PreferencesScreen /></ProtectedRoute>} /> */}
      <Route path="/addresses" element={<ProtectedRoute><AddressesScreen /></ProtectedRoute>} />
      <Route path="/orders" element={<ProtectedRoute><OrderHistoryPage /></ProtectedRoute>} />
      <Route path="/chat" element={<ProtectedRoute><ChatPage /></ProtectedRoute>} />
      <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
      <Route path="/search" element={<SearchPage />} />
      <Route path="/for-you" element={<ProtectedRoute><ForYouPage /></ProtectedRoute>} />
      <Route path="/for-you/:feature" element={<ProtectedRoute><AiFeaturePage /></ProtectedRoute>} />
      <Route path="/offers" element={<OffersScreen />} />
      <Route path="/help-support" element={<ProtectedRoute><HelpSupportScreen /></ProtectedRoute>} />
      
      <Route path="/about" element={<AboutUsPage />} />
      <Route path="/contact" element={<ContactUsPage />} />
      <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
      <Route path="/terms" element={<TermsConditionsPage />} />
      <Route path="/faq" element={<FAQPage />} />
      <Route path="/help" element={<ProtectedRoute><HelpSupportScreen /></ProtectedRoute>} />
      <Route path="/careers" element={<CareersPage />} />
      
      <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
      <Route path="/payments/subscriptions" element={<ProtectedRoute><SubscriptionsPage /></ProtectedRoute>} />
      <Route path="/payments/logs" element={<ProtectedRoute><PaymentLogsPage /></ProtectedRoute>} />
      <Route path="/payments/invoices" element={<ProtectedRoute><InvoicesPage /></ProtectedRoute>} />
      <Route path="/wallet" element={<ProtectedRoute><WalletPage /></ProtectedRoute>} />
      <Route path="/payment-history" element={<ProtectedRoute><PaymentHistoryPage /></ProtectedRoute>} />

      <Route path="*" element={<Navigate replace to="/home" />} />
    </Route>

    <Route path="/restaurant" element={<RestaurantRoute><RestaurantLayout /></RestaurantRoute>}>
      <Route index element={<RestaurantOverviewPage />} />
      <Route path="orders" element={<RestaurantOrdersPage />} />
      <Route path="menu" element={<RestaurantMenuPage />} />
      <Route path="inventory" element={<RestaurantInventoryPage />} />
      <Route path="profile" element={<RestaurantProfilePage />} />
    </Route>
  </Routes>
);

export default AppRoutes;
