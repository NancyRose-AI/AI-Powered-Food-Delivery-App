const paymentService = require('../../services/user/paymentService');
const Order = require('../../models/Order');
const Cart = require('../../models/Cart');

const initiatePayment = async (req, res, next) => {
  try {
    const { id: userId } = req.user;
    const { deliveryAddress, notes, couponCode } = req.body;

    if (!deliveryAddress) {
      return res.status(400).json({ success: false, message: 'Delivery address required' });
    }

    const cart = await Cart.findOne({ userId }).populate('items.foodId restaurantId');
    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ success: false, message: 'Cart is empty' });
    }

    // Calculate totals
    const tax = Math.round(cart.subtotal * 0.05);
    const total = cart.subtotal + cart.deliveryFee + tax - cart.discount;

    // Create order
    const order = await Order.create({
      userId,
      restaurantId: cart.restaurantId,
      items: cart.items.map((item) => ({
        foodId: item.foodId._id,
        name: item.foodId.name,
        price: item.price,
        quantity: item.quantity
      })),
      subtotal: cart.subtotal,
      deliveryFee: cart.deliveryFee,
      tax,
      discount: cart.discount,
      couponCode,
      total,
      deliveryAddress,
      notes,
      paymentMethod: 'razorpay',
      status: 'pending',
      payment: { status: 'initiated' },
      estimatedDelivery: new Date(Date.now() + 30 * 60 * 1000)
    });

    // Create Razorpay order
    const razorpayOrder = await paymentService.createRazorpayOrder(order);

    // Update order with Razorpay order ID
    order.payment.razorpayOrderId = razorpayOrder.id;
    await order.save();

    // Clear cart
    await Cart.deleteOne({ userId });

    res.json({
      success: true,
      data: {
        order,
        razorpayOrder,
        keyId: process.env.RAZORPAY_KEY_ID
      }
    });
  } catch (error) {
    next(error);
  }
};

const verifyPayment = async (req, res, next) => {
  try {
    const { orderId, razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body;

    // Verify signature
    const isSignatureValid = paymentService.verifyRazorpayPayment(
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
      process.env.RAZORPAY_KEY_SECRET
    );

    if (!isSignatureValid) {
      await paymentService.handlePaymentFailure(orderId);
      return res.status(400).json({ success: false, message: 'Payment verification failed' });
    }

    // Update order with payment details
    const updatedOrder = await paymentService.updateOrderWithPayment(orderId, razorpayPaymentId, razorpayOrderId);
    const { emitOrderConfirmed } = require('../../config/socket');
    if (updatedOrder) {
      emitOrderConfirmed(updatedOrder._id.toString(), updatedOrder.userId.toString());
    }

    res.json({
      success: true,
      message: 'Payment verified successfully',
      data: updatedOrder
    });
  } catch (error) {
    next(error);
  }
};

const handlePaymentError = async (req, res, next) => {
  try {
    const { orderId, error } = req.body;

    const updatedOrder = await paymentService.handlePaymentFailure(orderId);

    res.json({
      success: true,
      message: 'Payment cancelled',
      data: updatedOrder
    });
  } catch (error) {
    next(error);
  }
};

const refundOrder = async (req, res, next) => {
  try {
    const { orderId } = req.params;
    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    if (!order.payment.razorpayPaymentId) {
      return res.status(400).json({ success: false, message: 'No payment to refund' });
    }

    const refund = await paymentService.refundPayment(
      order.payment.razorpayPaymentId,
      order.total,
      req.user.id,
      orderId
    );

    order.payment.status = 'refunded';
    order.payment.refundId = refund.id;
    order.status = 'refunded';
    await order.save();

    res.json({
      success: true,
      message: 'Refund processed successfully',
      data: order
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { initiatePayment, verifyPayment, handlePaymentError, refundOrder };
