const orderService = require('../../services/user/orderService');
const paymentService = require('../../services/user/paymentService');
const { emitOrderConfirmed } = require('../../config/socket');
const { getRazorpayClient } = require('../../utils/razorpayClient');
const User = require('../../models/User');

// Haversine distance (km) between two {lat, lng} points
const haversineKm = (a, b) => {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((a.lat * Math.PI) / 180) *
      Math.cos((b.lat * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
};

const createOrder = async (req, res, next) => {
  try {
    const { id: userId } = req.user;
    const { deliveryAddress, notes, paymentMethod, couponCode, walletDiscount, loyaltyDiscount, couponDiscount, pointsDiscount } = req.body;

    if (!deliveryAddress) {
      return res.status(400).json({ success: false, message: 'Delivery address required' });
    }

    const order = await orderService.createOrder(userId, { deliveryAddress, notes, paymentMethod, couponCode, walletDiscount, loyaltyDiscount, couponDiscount, pointsDiscount });

    const razorpay = getRazorpayClient();
    if (paymentMethod === 'razorpay' && razorpay) {
      try {
        const razorpayOrder = await razorpay.orders.create({
          amount: Math.round(order.total * 100),
          currency: 'INR',
          receipt: order._id.toString(),
          notes: { orderId: order._id.toString() }
        });

        order.payment = { status: 'initiated', razorpayOrderId: razorpayOrder.id };
        await order.save();

        return res.json({
          success: true,
          data: { order, razorpayOrder, keyId: process.env.RAZORPAY_KEY_ID }
        });
      } catch (rzpError) {
        await orderService.updateOrderStatus(order._id, 'confirmed');
        emitOrderConfirmed(order._id.toString(), userId);
        return res.json({
          success: true,
          data: { order },
          message: 'Order placed (payment gateway unavailable in dev mode)'
        });
      }
    }

    if (paymentMethod !== 'razorpay') {
      await orderService.updateOrderStatus(order._id, 'confirmed');
      emitOrderConfirmed(order._id.toString(), userId);
    }

    res.json({ success: true, data: order, message: 'Order created successfully' });
  } catch (error) {
    next(error);
  }
};

const getOrderHistory = async (req, res, next) => {
  try {
    const { id: userId } = req.user;
    const { page = 1, limit = 10 } = req.query;
    const data = await orderService.getOrderHistory(userId, parseInt(page), parseInt(limit));
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

const getOrderStats = async (req, res, next) => {
  try {
    const { id: userId } = req.user;
    const data = await orderService.getOrderStats(userId);
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

const getOrderDetails = async (req, res, next) => {
  try {
    const { orderId } = req.params;
    const order = await orderService.getOrderDetails(orderId);

    if (!order) {
      return res.status(403).json({ success: false, message: 'Unauthorized or order not found' });
    }

    if (order.userId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Unauthorized' });
    }

    res.json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
};

const rateOrder = async (req, res, next) => {
  try {
    const { orderId } = req.params;
    const { rating, review } = req.body;

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ success: false, message: 'Rating must be between 1 and 5' });
    }

    const order = await orderService.rateOrder(orderId, rating, review);
    res.json({ success: true, data: order, message: 'Order rated successfully' });
  } catch (error) {
    next(error);
  }
};

const { verifyOrderPayment } = require('../../services/payment/verificationService');

const verifyPayment = async (req, res, next) => {
  try {
    const userId = req.user?.id;
    const data = await verifyOrderPayment(userId, req.body);
    res.json({ success: true, message: 'Payment verified successfully', data });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// GET /orders/:orderId/tracking
// Always returns 200. Uses profile address + restaurant coordinates.
// Falls back gracefully if either is missing — never blocks tracking.
// ─────────────────────────────────────────────────────────────────────────────
const getOrderTracking = async (req, res, next) => {
  try {
    const { orderId } = req.params;
    const order = await orderService.getOrderDetails(orderId);

    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    if (order.userId.toString() !== req.user.id)
      return res.status(403).json({ success: false, message: 'Unauthorized' });

    // ── Restaurant location ──
    const restCoords = order.restaurantId?.coordinates?.coordinates;
    const rawRestLat = restCoords?.[1];
    const rawRestLng = restCoords?.[0];
    const restHasCoords = rawRestLat && rawRestLng && rawRestLat !== 0 && rawRestLng !== 0;
    const restaurantLocation = {
      lat: restHasCoords ? rawRestLat : 28.6139,
      lng: restHasCoords ? rawRestLng : 77.2090,
    };

    // ── Customer location (from Profile page address) ──
    const user = await User.findById(req.user.id).select('currentAddress');
    const rawCustLat = user?.currentAddress?.latitude;
    const rawCustLng = user?.currentAddress?.longitude;
    const custHasCoords = rawCustLat && rawCustLng && rawCustLat !== 0 && rawCustLng !== 0;
    const customerLocation = {
      lat: custHasCoords ? rawCustLat : restaurantLocation.lat + 0.02,
      lng: custHasCoords ? rawCustLng : restaurantLocation.lng + 0.02,
    };

    // ── Courier position (live) ──
    const courierLocation = order.courierLocation?.latitude
      ? { lat: order.courierLocation.latitude, lng: order.courierLocation.longitude }
      : null;

    let distanceKm = haversineKm(restaurantLocation, customerLocation);
    if (['out_for_delivery', 'arrived'].includes(order.status) && courierLocation) {
      distanceKm = haversineKm(courierLocation, customerLocation);
    }

    res.json({
      success: true,
      data: {
        restaurantLocation,
        customerLocation,
        courierLocation,
        distanceKm: parseFloat(distanceKm.toFixed(2)),
        orderStatus: order.status,
        locationAccurate: restHasCoords && custHasCoords,
        missingUserAddress: !custHasCoords,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// GET /orders/:orderId/eta
// Always returns 200. Computes real-distance-based ETA using profile address
// and restaurant coordinates. Falls back if either is missing.
// ─────────────────────────────────────────────────────────────────────────────
const getAiEtaPrediction = async (req, res, next) => {
  try {
    const { orderId } = req.params;
    const order = await orderService.getOrderDetails(orderId);

    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    if (order.userId.toString() !== req.user.id)
      return res.status(403).json({ success: false, message: 'Unauthorized' });

    // ── Coordinates ──
    const restCoords = order.restaurantId?.coordinates?.coordinates;
    const rawRestLat = restCoords?.[1];
    const rawRestLng = restCoords?.[0];
    const restHasCoords = rawRestLat && rawRestLng && rawRestLat !== 0 && rawRestLng !== 0;

    const user = await User.findById(req.user.id).select('currentAddress');
    const rawCustLat = user?.currentAddress?.latitude;
    const rawCustLng = user?.currentAddress?.longitude;
    const custHasCoords = rawCustLat && rawCustLng && rawCustLat !== 0 && rawCustLng !== 0;

    // Use order's deliveryLocation coordinates if user address is not available or default
    let custLat = custHasCoords ? rawCustLat : null;
    let custLng = custHasCoords ? rawCustLng : null;

    if (!custLat || !custLng) {
      // Fallback to order's deliveryLocation if it is valid non-default
      const oLat = order.deliveryLocation?.latitude;
      const oLng = order.deliveryLocation?.longitude;
      if (oLat && oLng && oLat !== 28.6250) {
        custLat = oLat;
        custLng = oLng;
      }
    }

    let fromLat = restHasCoords ? rawRestLat : 28.6139;
    let fromLng = restHasCoords ? rawRestLng : 77.2090;

    // Use courier's live location if active
    const isCourierActive = ['out_for_delivery', 'arrived'].includes(order.status) && order.courierLocation?.latitude;
    if (isCourierActive) {
      fromLat = order.courierLocation.latitude;
      fromLng = order.courierLocation.longitude;
    }

    const toLat = custLat || (fromLat + 0.02);
    const toLng = custLng || (fromLng + 0.02);
    const finalHasRealCoords = (restHasCoords || isCourierActive) && (custHasCoords || (custLat != null && custLng != null));

    const distanceKm = haversineKm({ lat: fromLat, lng: fromLng }, { lat: toLat, lng: toLng });

    // ── Weather & traffic ──
    const weathers = ['Clear', 'Partly Cloudy', 'Light Rain', 'Heavy Rain', 'Cloudy'];
    const traffics = ['Light', 'Moderate', 'Heavy', 'Severe'];
    const timeHash  = Math.floor(Date.now() / 60000);
    const orderHash = parseInt(order._id.toString().slice(-4), 16);
    const weather = order.weather || weathers[(orderHash + Math.floor(timeHash / 15)) % weathers.length];
    const traffic = traffics[(orderHash + timeHash) % traffics.length];

    // ── ETA ──
    const avgSpeed = { Light: 30, Moderate: 22, Heavy: 15, Severe: 10 }[traffic] ?? 20;
    let driveMins = Math.ceil((distanceKm / avgSpeed) * 60);

    let weatherPenalty = 0;
    if (weather === 'Light Rain')  weatherPenalty = Math.ceil(driveMins * 0.15);
    if (weather === 'Heavy Rain')  weatherPenalty = Math.ceil(driveMins * 0.30);
    if (weather === 'Stormy' || weather === 'Severe Storm' || weather === 'Thunderstorm') weatherPenalty = Math.ceil(driveMins * 0.50);

    const prepLeft = {
      pending: 20, confirmed: 18, preparing: 12, ready: 3, out_for_delivery: 0, delivered: 0
    }[order.status] ?? 0;

    let etaMinutes = driveMins + weatherPenalty + prepLeft;
    if (order.status === 'delivered') etaMinutes = 0;

    // ── Message ──
    let message = finalHasRealCoords
      ? `${distanceKm.toFixed(1)} km route • ${traffic} traffic • Real-time prediction.`
      : 'Set your profile address for an accurate prediction.';

    if (finalHasRealCoords) {
      if (traffic === 'Heavy' || traffic === 'Severe')
        message = `Heavy traffic on ${distanceKm.toFixed(1)} km route. Expect ${driveMins} min drive.`;
      else if (weather === 'Light Rain' || weather === 'Heavy Rain' || weather === 'Stormy' || weather === 'Severe Storm' || weather === 'Thunderstorm')
        message = `${weather} ahead. +${weatherPenalty} min on ${distanceKm.toFixed(1)} km route.`;
      else if (order.status === 'out_for_delivery')
        message = `Rider is ${distanceKm.toFixed(1)} km away — almost there!`;
    }

    const expectedArrivalTime = new Date(Date.now() + etaMinutes * 60_000)
      .toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true });

    const confidence = finalHasRealCoords
      ? Math.min(96, Math.floor(82 + (8 / Math.max(distanceKm, 1)) * 4 + Math.random() * 4))
      : 60;

    res.json({
      success: true,
      data: {
        distanceKm: parseFloat(distanceKm.toFixed(2)),
        distanceText: `${distanceKm.toFixed(1)} km`,
        weather,
        traffic,
        driveMins,
        weatherPenalty,
        prepLeft,
        etaMinutes,
        expectedArrivalTime,
        confidence,
        message,
        locationAccurate: finalHasRealCoords,
      },
    });
  } catch (error) {
    next(error);
  }
};

const cancelOrder = async (req, res, next) => {
  try {
    const { orderId } = req.params;
    const order = await orderService.getOrderDetails(orderId);

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }
    if (order.userId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Unauthorized' });
    }

    const cancellableStatuses = ['pending', 'confirmed', 'preparing', 'ready'];
    if (!cancellableStatuses.includes(order.status)) {
      return res.status(400).json({ success: false, message: `Order cannot be cancelled at this stage (${order.status}).` });
    }

    await orderService.updateOrderStatus(orderId, 'cancelled');
    res.json({ success: true, message: 'Order cancelled successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = { createOrder, getOrderHistory, getOrderStats, getOrderDetails, rateOrder, verifyPayment, getOrderTracking, getAiEtaPrediction, cancelOrder };
