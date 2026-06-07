const Order = require('../models/Order');
const { emitOrderStatus } = require('../services/socket/notificationEmitter');

// ─── Realistic timing (in ms) per stage ───────────────────────────────────────
// confirmed  → 30s  (restaurant accepts)
// preparing  → 3min (food being made)
// ready      → 1min (bagged and waiting)
// out_for_delivery → 5min (rider travelling)
// delivered  → end
const STAGE_DELAYS = [30000, 3 * 60000, 60000, 5 * 60000, 10000];

const STATUS_FLOW = ['confirmed', 'preparing', 'ready', 'out_for_delivery', 'arrived', 'delivered'];
const STATUS_MESSAGES = {
  confirmed:        'Your order has been confirmed!',
  preparing:        'Chef is preparing your food…',
  ready:            'Order is packed and ready for pickup',
  out_for_delivery: 'Rider is on the way to you!',
  arrived:          'Rider has arrived at your location!',
  delivered:        'Order delivered! Enjoy your meal 🎉',
};

// ─── Smooth courier path: linearly interpolate from restaurant → customer ──────
function interpolate(from, to, t) {
  return {
    lat: from.lat + (to.lat - from.lat) * t,
    lng: from.lng + (to.lng - from.lng) * t,
  };
}

const startOrderTrackingSimulation = async (io, orderId, userId) => {
  // Load order with restaurant location
  let order;
  try {
    order = await Order.findById(orderId).populate('restaurantId', 'coordinates');
  } catch { return; }

  // Restaurant coords (fallback to New Delhi if not set)
  const restCoords = order?.restaurantId?.coordinates?.coordinates;
  const restLat = restCoords?.[1] && restCoords[1] !== 0 ? restCoords[1] : 28.6139;
  const restLng = restCoords?.[0] && restCoords[0] !== 0 ? restCoords[0] : 77.2090;

  // Customer coords (from deliveryLocation saved at order time)
  const custLat = order?.deliveryLocation?.latitude && order.deliveryLocation.latitude !== 0
    ? order.deliveryLocation.latitude : restLat + 0.018;
  const custLng = order?.deliveryLocation?.longitude && order.deliveryLocation.longitude !== 0
    ? order.deliveryLocation.longitude : restLng + 0.018;

  const from = { lat: restLat, lng: restLng };
  const to   = { lat: custLat, lng: custLng };

  let step = 0;
  let locationInterval = null;
  let locationStep = 0;

  const scheduleNext = () => {
    if (step >= STATUS_FLOW.length) return;

    const delay = step < STAGE_DELAYS.length ? STAGE_DELAYS[step] : 30000;

    setTimeout(async () => {
      const status = STATUS_FLOW[step];
      try {
        const updates = { status };

        if (status === 'out_for_delivery') {
          // Start courier at restaurant position
          updates.courierLocation = { latitude: restLat, longitude: restLng };
        }

        const updatedOrder = await Order.findByIdAndUpdate(orderId, updates, { new: true });
        if (!updatedOrder) return;

        const restId = updatedOrder.restaurantId?.toString();

        // Emit actual status to user tracking room (which will be 'delivered' if COD auto-completes)
        io.to(`order-${orderId}`).emit('order-status-updated', {
          orderId, status: updatedOrder.status, order: updatedOrder,
        });

        // Emit actual status to restaurant dashboard
        if (restId) {
          io.to(`restaurant-${restId}`).emit('restaurant-order-updated', {
            orderId, status: updatedOrder.status, order: updatedOrder,
          });
        }

        // Push notification
        await emitOrderStatus(userId, orderId, updatedOrder.status, STATUS_MESSAGES[updatedOrder.status]);

        if (status === 'out_for_delivery') {
          // Emit initial position at restaurant
          io.to(`order-${orderId}`).emit('delivery-location-updated', {
            orderId,
            latitude: restLat,
            longitude: restLng,
            status,
            timestamp: new Date().toISOString(),
          });

          // Smooth movement: divide 5-min delivery into 30 ticks (every 10s)
          const TOTAL_TICKS = 30;
          locationStep = 0;

          locationInterval = setInterval(async () => {
            try {
              locationStep += 1;
              const t = Math.min(locationStep / TOTAL_TICKS, 1);

              // Interpolate with tiny random wobble for realism
              const pos = interpolate(from, to, t);
              pos.lat += (Math.random() - 0.5) * 0.0005;
              pos.lng += (Math.random() - 0.5) * 0.0005;

              await Order.findByIdAndUpdate(orderId, {
                courierLocation: { latitude: pos.lat, longitude: pos.lng },
              });

              io.to(`order-${orderId}`).emit('delivery-location-updated', {
                orderId,
                latitude: pos.lat,
                longitude: pos.lng,
                status: 'out_for_delivery',
                timestamp: new Date().toISOString(),
              });

              // Stop when reached destination
              if (locationStep >= TOTAL_TICKS) {
                clearInterval(locationInterval);
              }
            } catch {
              clearInterval(locationInterval);
            }
          }, 10000); // every 10 seconds
        }
      } catch (error) {
        console.error('[Simulation] Error at step', step, error.message);
      }

      step += 1;
      scheduleNext();
    }, delay);
  };

  scheduleNext();
};

module.exports = { startOrderTrackingSimulation };
