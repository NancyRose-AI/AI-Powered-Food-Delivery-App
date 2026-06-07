# Razorpay Integration Architecture

This structure provides a secure, production-ready foundation. It is designed to be inactive until valid credentials are added to the environment variables.

## Backend Structure

### 1. Service Layer (`services/razorpayService.js`)
Handles SDK initialization and core Razorpay API interactions.
```javascript
const Razorpay = require('razorpay');

const isConfigured = process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET;

const razorpayInstance = isConfigured 
  ? new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    })
  : null;

module.exports = {
  isConfigured,
  createOrder: async (options) => {
    if (!razorpayInstance) throw new Error('Razorpay is not configured');
    return await razorpayInstance.orders.create(options);
  },
  // Verify signature helper would go here
};
```

### 2. Controller (`controllers/paymentController.js`)
Manages the order creation flow.
```javascript
const razorpayService = require('../services/razorpayService');

exports.createOrder = async (req, res) => {
  try {
    if (!razorpayService.isConfigured) {
      return res.status(503).json({ message: 'Razorpay is not configured' });
    }
    const { amount, currency } = req.body;
    const order = await razorpayService.createOrder({ amount, currency });
    res.status(200).json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
```

### 3. Routes (`routes/paymentRoutes.js`)
```javascript
const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');

router.post('/create-order', paymentController.createOrder);

module.exports = router;
```

---

## Frontend Integration

### 1. API Service (`src/services/paymentApi.js`)
```javascript
import apiClient from './api';

export const createRazorpayOrder = async (orderData) => {
  return await apiClient.post('/payment/create-order', orderData);
};
```

### 2. Checkout UI (`src/screens/CheckoutScreen.jsx`)
```jsx
// Logic to include in CheckoutScreen
const [isConfigured, setIsConfigured] = useState(false);

// Check configuration status on load
useEffect(() => {
    // Call a backend endpoint that returns { isConfigured: boolean }
    apiClient.get('/payment/config').then(res => setIsConfigured(res.data.isConfigured));
}, []);

// Render based on config
{isConfigured ? (
    <Button onClick={initiatePayment}>Pay with Razorpay</Button>
) : (
    <p>Razorpay is not configured yet.</p>
)}
```
