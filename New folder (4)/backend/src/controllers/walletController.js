const { getRazorpayClient } = require('../utils/razorpayClient');
const crypto = require('crypto');
const Wallet = require('../models/Wallet');

exports.createOrder = async (req, res) => {
  try {
    const { amount } = req.body;
    const options = {
      amount: amount * 100, // amount in paisa
      currency: 'INR',
      receipt: `receipt_wallet_${Date.now()}`,
    };

    const client = getRazorpayClient();
    if (!client) throw new Error("Razorpay not configured");
    const order = await client.orders.create(options);
    
    // Ensure a wallet exists for the user
    let wallet = await Wallet.findOne({ userId: req.user.id });
    if (!wallet) {
      wallet = await Wallet.create({ userId: req.user.id, balance: 0, transactions: [] });
    }

    // Add pending transaction
    wallet.transactions.push({
      amount,
      type: 'credit',
      status: 'pending',
      orderId: order.id,
    });
    await wallet.save();

    res.status(200).json({ success: true, order, key: process.env.RAZORPAY_KEY_ID });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.verifyPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, amount } = req.body;
    
    const sign = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSign = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(sign.toString())
      .digest("hex");

    if (razorpay_signature !== expectedSign) {
      return res.status(400).json({ success: false, message: "Invalid signature" });
    }

    const wallet = await Wallet.findOne({ userId: req.user.id });
    if (!wallet) {
      return res.status(404).json({ success: false, message: "Wallet not found" });
    }

    const transaction = wallet.transactions.find(t => t.orderId === razorpay_order_id);
    if (!transaction) {
      return res.status(404).json({ success: false, message: "Transaction not found" });
    }

    if (transaction.status === 'success') {
      return res.status(400).json({ success: false, message: "Transaction already processed" });
    }

    transaction.paymentId = razorpay_payment_id;
    transaction.status = 'success';
    wallet.balance += amount;

    await wallet.save();

    res.status(200).json({ success: true, message: "Payment verified and balance updated", balance: wallet.balance });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getBalance = async (req, res) => {
  try {
    let wallet = await Wallet.findOne({ userId: req.user.id });
    if (!wallet) {
      wallet = await Wallet.create({ userId: req.user.id, balance: 0, transactions: [] });
    }
    res.status(200).json({ success: true, balance: wallet.balance });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getTransactions = async (req, res) => {
  try {
    let wallet = await Wallet.findOne({ userId: req.user.id });
    if (!wallet) {
      wallet = await Wallet.create({ userId: req.user.id, balance: 0, transactions: [] });
    }
    // Sort transactions by descending createdAt
    const transactions = wallet.transactions.sort((a, b) => b.createdAt - a.createdAt);
    res.status(200).json({ success: true, transactions });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
