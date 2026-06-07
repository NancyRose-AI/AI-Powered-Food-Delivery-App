const mongoose = require('mongoose');
const Order = require('../../models/Order');
const Cart = require('../../models/Cart');
const { createOrder: createRzOrder } = require('../../services/payment/razorpayCore');
const { verifyOrderPayment } = require('../../services/payment/verificationService');
const { processRefund } = require('../../services/payment/refundService');
const subscriptionService = require('../../services/payment/subscriptionService');
const { listLogs } = require('../../services/payment/paymentLogService');
const { listInvoices, getInvoice, buildInvoiceHtml } = require('../../services/payment/invoiceService');
const { createLog } = require('../../services/payment/paymentLogService');
const { handleWebhook } = require('../../services/payment/webhookService');

const initiateOrderPayment = async (req, res, next) => {
  try {
    const { id: userId } = req.user;
    const { deliveryAddress, notes, couponCode, walletDiscount, loyaltyDiscount, couponDiscount, pointsDiscount } = req.body;

    if (!deliveryAddress) {
      return res.status(400).json({ success: false, message: 'Delivery address required' });
    }

    const cart = await Cart.findOne({ userId: new mongoose.Types.ObjectId(userId) }).populate('items.foodId restaurantId');
    console.log('[DEBUG] initiateOrderPayment - cart:', JSON.stringify(cart));
    if (!cart?.items?.length) {
      return res.status(400).json({ success: false, message: 'Cart is empty' });
    }

    const totalClientDiscount = (walletDiscount || 0) + (loyaltyDiscount || 0) + (couponDiscount || 0) + (pointsDiscount || 0);

    // Save temporary details to cart so verifyPayment can use them to build the Order
    cart.deliveryAddress = deliveryAddress;
    cart.notes = notes;
    cart.couponCode = couponCode || '';
    cart.discount = totalClientDiscount;
    await cart.save();

    const tax = Math.round(cart.subtotal * 0.05);
    const platformFee = 5;
    const total = cart.subtotal + cart.deliveryFee + tax + platformFee - totalClientDiscount;

    let razorpayOrder = null;
    try {
      razorpayOrder = await createRzOrder({
        amount: total,
        receipt: `cart_${userId}`.substring(0, 40),
        notes: { userId: userId.toString(), type: 'checkout' }
      });
    } catch (rzpErr) {
      await createLog({
        userId,
        type: 'order',
        action: 'failed',
        status: 'failed',
        amount: total,
        message: rzpErr.message
      });
      return res.status(503).json({ success: false, message: 'Payment gateway unavailable' });
    }

    await createLog({
      userId,
      type: 'order',
      action: 'initiated',
      status: 'pending',
      amount: total,
      razorpayOrderId: razorpayOrder.id,
      message: 'Razorpay order created for checkout'
    });

    res.json({
      success: true,
      data: { razorpayOrder, keyId: process.env.RAZORPAY_KEY_ID }
    });
  } catch (error) {
    next(error);
  }
};

const verifyPayment = async (req, res, next) => {
  try {
    const data = await verifyOrderPayment(req.user.id, req.body);
    res.json({ success: true, message: 'Payment verified', data });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const paymentFailed = async (req, res, next) => {
  try {
    const { orderId, error: errMsg } = req.body;
    await Order.findByIdAndUpdate(orderId, { status: 'cancelled', 'payment.status': 'failed' });
    await createLog({
      userId: req.user.id,
      orderId,
      type: 'order',
      action: 'cancelled',
      status: 'failed',
      amount: 0,
      message: errMsg || 'Payment cancelled by user'
    });
    res.json({ success: true, message: 'Payment marked as cancelled' });
  } catch (error) {
    next(error);
  }
};

const refund = async (req, res, next) => {
  try {
    const { orderId } = req.params;
    const data = await processRefund(req.user.id, orderId, req.body);
    res.json({ success: true, message: 'Refund processed', data });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const PaymentLog = require('../../models/PaymentLog');

const getPaymentLogs = async (req, res, next) => {
  try {
    const data = await listLogs(req.user.id, req.query);
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

const getPaymentHistory = async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = { userId: req.user.id };
    if (status && status !== 'all') {
      filter.status = status;
    }

    const logs = await PaymentLog.find(filter)
      .populate({
        path: 'orderId',
        populate: { path: 'restaurantId', select: 'name image' }
      })
      .populate({
        path: 'subscriptionId',
        populate: { path: 'planId', select: 'name' }
      })
      .sort({ createdAt: -1 });

    const formattedHistory = logs.map(log => {
      let title = 'Transaction';
      let image = null;

      if (log.type === 'order' && log.orderId) {
        title = log.orderId.restaurantId?.name || 'Order Payment';
        image = log.orderId.restaurantId?.image;
      } else if (log.type === 'subscription' && log.subscriptionId) {
        title = `Subscription: ${log.subscriptionId.plan || 'Premium'}`;
        image = 'https://ui-avatars.com/api/?name=FoodFlow&background=f97316&color=fff'; // Fallback
      }

      return {
        _id: log._id,
        title,
        image,
        amount: log.amount,
        status: log.status,
        type: log.type,
        action: log.action,
        paymentMethod: log.rawPayload?.method || 'razorpay',
        createdAt: log.createdAt
      };
    });

    res.json({ success: true, data: formattedHistory });
  } catch (error) {
    next(error);
  }
};

const getInvoices = async (req, res, next) => {
  try {
    const data = await listInvoices(req.user.id, parseInt(req.query.page, 10) || 1);
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

const getInvoiceById = async (req, res, next) => {
  try {
    const invoice = await getInvoice(req.user.id, req.params.invoiceId);
    if (!invoice) return res.status(404).json({ success: false, message: 'Invoice not found' });
    res.json({ success: true, data: invoice });
  } catch (error) {
    next(error);
  }
};

const downloadInvoice = async (req, res, next) => {
  try {
    const invoice = await getInvoice(req.user.id, req.params.invoiceId);
    if (!invoice) return res.status(404).send('Invoice not found');
    const html = buildInvoiceHtml(invoice);
    res.setHeader('Content-Type', 'text/html');
    res.setHeader('Content-Disposition', `inline; filename="${invoice.invoiceNumber}.html"`);
    res.send(html);
  } catch (error) {
    next(error);
  }
};

const listPlans = async (req, res, next) => {
  try {
    const plans = await subscriptionService.listPlans();
    res.json({ success: true, data: plans });
  } catch (error) {
    next(error);
  }
};

const createSubscription = async (req, res, next) => {
  try {
    console.log('[DEBUG] createSubscription initiated');
    console.log('[DEBUG] UserID:', req.user.id);
    console.log('[DEBUG] PlanID:', req.body.planId);
    
    const data = await subscriptionService.initiateSubscriptionUpgrade(req.user.id, req.body.planId);
    
    console.log('[DEBUG] Subscription upgrade successful');
    res.json({ success: true, data });
  } catch (error) {
    console.error('[DEBUG] Subscription creation failed!');
    console.error('[DEBUG] Error:', error);
    
    const errMsg = error.error?.description || error.message || 'Payment gateway configuration error';
    res.status(400).json({ success: false, message: errMsg });
  }
};

const verifySubscription = async (req, res, next) => {
  try {
    const data = await subscriptionService.verifySubscriptionUpgrade(req.user.id, req.body);
    res.json({ success: true, data });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const getSubscriptions = async (req, res, next) => {
  try {
    const subs = await subscriptionService.getUserSubscriptions(req.user.id);
    res.json({ success: true, data: subs });
  } catch (error) {
    next(error);
  }
};

const cancelSubscription = async (req, res, next) => {
  try {
    const sub = await subscriptionService.cancelSubscription(req.user.id, req.params.subscriptionId);
    res.json({ success: true, data: sub });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const webhook = async (req, res) => {
  try {
    const signature = req.headers['x-razorpay-signature'];
    const rawBody = req.rawBody || JSON.stringify(req.body);
    await handleWebhook(rawBody, signature);
    res.json({ status: 'ok' });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

module.exports = {
  initiateOrderPayment,
  verifyPayment,
  paymentFailed,
  refund,
  getPaymentLogs,
  getPaymentHistory,
  getInvoices,
  getInvoiceById,
  downloadInvoice,
  listPlans,
  createSubscription,
  verifySubscription,
  getSubscriptions,
  cancelSubscription,
  webhook
};
