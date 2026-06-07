const Subscription = require('../../models/Subscription');
const SubscriptionPlan = require('../../models/SubscriptionPlan');
const User = require('../../models/User');
const { getRazorpayClient } = require('../../utils/razorpayClient');
const { verifyPaymentSignature, createOrder } = require('./razorpayCore');
const { createLog } = require('./paymentLogService');
const { generateSubscriptionInvoice } = require('./invoiceService');

const listPlans = () => SubscriptionPlan.find({ isActive: true });

const initiateSubscriptionUpgrade = async (userId, planId) => {
  const user = await User.findById(userId);
  if (!user) throw new Error('User not found');

  const plan = await SubscriptionPlan.findById(planId);
  if (!plan || !plan.isActive) throw new Error('Invalid subscription plan');

  if (user.subscription?.plan === plan.name.toLowerCase() && user.subscription?.status === 'active') {
    throw new Error('You already have this plan active');
  }

  // Free plans don't need Razorpay
  if (plan.amount === 0) {
    user.subscription = {
      plan: plan.name.toLowerCase(),
      status: 'active',
      startDate: new Date(),
      endDate: null // Infinite or very long
    };
    await user.save();
    return { success: true, message: 'Upgraded to free plan', plan: user.subscription.plan };
  }

  const razorpayOrder = await createOrder({
    amount: plan.amount,
    receipt: `sub_${userId.toString().slice(-8)}_${Date.now()}`,
    notes: {
      userId: userId.toString(),
      planId: planId.toString(),
      planName: plan.name,
      type: 'subscription_upgrade'
    }
  });

  await createLog({
    userId,
    type: 'subscription',
    action: 'initiated',
    status: 'pending',
    amount: plan.amount,
    razorpayOrderId: razorpayOrder.id,
    message: `Subscription upgrade initiated for ${plan.name}`
  });

  return {
    success: true,
    razorpayOrder,
    keyId: process.env.RAZORPAY_KEY_ID,
    plan: {
      name: plan.name,
      amount: plan.amount
    }
  };
};

const verifySubscriptionUpgrade = async (userId, { razorpayOrderId, razorpayPaymentId, razorpaySignature }) => {
  console.log('Verifying subscription upgrade for user:', userId);
  const user = await User.findById(userId);
  if (!user) throw new Error('User not found');

  const isValid = verifyPaymentSignature(
    razorpayOrderId,
    razorpayPaymentId,
    razorpaySignature,
    process.env.RAZORPAY_KEY_SECRET
  );

  if (!isValid) {
    console.error('Invalid signature for order:', razorpayOrderId);
    await createLog({
      userId,
      type: 'subscription',
      action: 'failed',
      status: 'failed',
      razorpayOrderId,
      razorpayPaymentId,
      message: 'Subscription payment verification failed: Invalid signature'
    });
    throw new Error('Subscription verification failed: Invalid signature');
  }

  const client = getRazorpayClient();
  if (!client) throw new Error('Razorpay not configured');

  let rzOrder;
  try {
    rzOrder = await client.orders.fetch(razorpayOrderId);
  } catch (err) {
    console.error('Failed to fetch Razorpay order:', err.message);
    throw new Error('Failed to fetch order details from Razorpay');
  }

  const planId = rzOrder.notes.planId;
  const planName = rzOrder.notes.planName;

  const plan = await SubscriptionPlan.findById(planId);
  if (!plan) throw new Error('Plan not found during verification');

  const startDate = new Date();
  const endDate = new Date();
  endDate.setMonth(endDate.getMonth() + 1);

  user.subscription = {
    plan: planName.toLowerCase(),
    status: 'active',
    startDate,
    endDate,
    razorpayPaymentId,
    razorpayOrderId
  };
  await user.save();
  console.log(`User ${userId} upgraded to ${planName}`);

  // Create a record in Subscription model for history
  const subscription = await Subscription.create({
    userId,
    planId: plan._id,
    status: 'active',
    currentStart: startDate,
    currentEnd: endDate,
    amount: plan.amount,
    razorpayPaymentId,
    razorpayOrderId
  });

  try {
    await generateSubscriptionInvoice(subscription, plan, razorpayPaymentId, plan.amount);
  } catch (err) {
    console.error('Failed to generate invoice:', err.message);
  }

  await createLog({
    userId,
    subscriptionId: subscription._id,
    type: 'subscription',
    action: 'verified',
    status: 'success',
    amount: plan.amount,
    razorpayOrderId,
    razorpayPaymentId,
    message: `Subscription upgraded to ${planName}`
  });

  return { success: true, user };
};

const cancelSubscription = async (userId, subscriptionId) => {
  const sub = await Subscription.findOne({ _id: subscriptionId, userId });
  if (!sub) throw new Error('Subscription not found');
  if (sub.status === 'cancelled') throw new Error('Already cancelled');

  sub.status = 'cancelled';
  await sub.save();

  // Update user subscription status
  await User.findByIdAndUpdate(userId, { 'subscription.status': 'cancelled' });

  await createLog({
    userId,
    subscriptionId: sub._id,
    type: 'subscription',
    action: 'cancelled',
    status: 'success',
    amount: 0,
    message: 'Subscription cancelled by user',
  });

  return { success: true };
};

const getUserSubscriptions = (userId) =>
  Subscription.find({ userId }).sort({ createdAt: -1 }).populate('planId');

module.exports = {
  listPlans,
  initiateSubscriptionUpgrade,
  verifySubscriptionUpgrade,
  getUserSubscriptions,
  cancelSubscription,
};
