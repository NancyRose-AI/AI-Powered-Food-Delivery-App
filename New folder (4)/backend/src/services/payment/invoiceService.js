const Invoice = require('../../models/Invoice');
const Order = require('../../models/Order');
const User = require('../../models/User');
const { createLog } = require('./paymentLogService');

const generateInvoiceNumber = async () => {
  const count = await Invoice.countDocuments();
  const date = new Date();
  return `FF-${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}-${String(count + 1).padStart(5, '0')}`;
};

const generateOrderInvoice = async (order, paymentId) => {
  const user = await User.findById(order.userId);
  const invoiceNumber = await generateInvoiceNumber();

  const lineItems = order.items.map((item) => ({
    description: item.name,
    quantity: item.quantity,
    unitPrice: item.price,
    amount: item.price * item.quantity
  }));

  const invoice = await Invoice.create({
    invoiceNumber,
    userId: order.userId,
    orderId: order._id,
    type: 'order',
    lineItems,
    subtotal: order.subtotal,
    tax: order.tax,
    discount: order.discount,
    total: order.total,
    paymentId,
    razorpayOrderId: order.payment?.razorpayOrderId,
    status: 'paid',
    billingAddress: order.deliveryAddress,
    customerName: user?.name,
    customerEmail: user?.email,
    paidAt: new Date()
  });

  await createLog({
    userId: order.userId,
    orderId: order._id,
    invoiceId: invoice._id,
    type: 'order',
    action: 'invoice_generated',
    status: 'success',
    amount: order.total,
    razorpayPaymentId: paymentId,
    message: `Invoice ${invoiceNumber} generated`
  });

  return invoice;
};

const generateSubscriptionInvoice = async (subscription, plan, paymentId, amount) => {
  const user = await User.findById(subscription.userId);
  const invoiceNumber = await generateInvoiceNumber();

  const invoice = await Invoice.create({
    invoiceNumber,
    userId: subscription.userId,
    subscriptionId: subscription._id,
    type: 'subscription',
    lineItems: [
      {
        description: `${plan.name} (${plan.interval})`,
        quantity: 1,
        unitPrice: amount,
        amount
      }
    ],
    subtotal: amount,
    tax: 0,
    discount: 0,
    total: amount,
    paymentId,
    status: 'paid',
    customerName: user?.name,
    customerEmail: user?.email,
    paidAt: new Date()
  });

  await createLog({
    userId: subscription.userId,
    subscriptionId: subscription._id,
    invoiceId: invoice._id,
    type: 'subscription',
    action: 'invoice_generated',
    status: 'success',
    amount,
    razorpayPaymentId: paymentId,
    message: `Subscription invoice ${invoiceNumber} generated`
  });

  return invoice;
};

const listInvoices = async (userId, page = 1, limit = 20) => {
  const skip = (page - 1) * limit;
  const [invoices, total] = await Promise.all([
    Invoice.find({ userId }).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Invoice.countDocuments({ userId })
  ]);
  return { invoices, total, pages: Math.ceil(total / limit) };
};

const getInvoice = async (userId, invoiceId) => {
  return Invoice.findOne({ _id: invoiceId, userId });
};

const buildInvoiceHtml = (invoice) => {
  const items = invoice.lineItems
    .map(
      (i) =>
        `<tr><td>${i.description}</td><td>${i.quantity}</td><td>₹${i.unitPrice}</td><td>₹${i.amount}</td></tr>`
    )
    .join('');
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Invoice ${invoice.invoiceNumber}</title>
<style>body{font-family:sans-serif;max-width:720px;margin:40px auto;padding:20px}table{width:100%;border-collapse:collapse}th,td{border:1px solid #ddd;padding:8px;text-align:left}h1{color:#ea580c}</style></head>
<body><h1>FoodFlow Invoice</h1><p><strong>${invoice.invoiceNumber}</strong></p>
<p>${invoice.customerName || ''} &lt;${invoice.customerEmail || ''}&gt;</p>
<p>Issued: ${new Date(invoice.issuedAt).toLocaleString()}</p>
<table><thead><tr><th>Item</th><th>Qty</th><th>Price</th><th>Amount</th></tr></thead><tbody>${items}</tbody></table>
<p>Subtotal: ₹${invoice.subtotal || 0}</p><p>Tax: ₹${invoice.tax || 0}</p><p>Discount: ₹${invoice.discount || 0}</p>
<h2>Total: ₹${invoice.total}</h2><p>Status: ${invoice.status}</p></body></html>`;
};

module.exports = {
  generateOrderInvoice,
  generateSubscriptionInvoice,
  listInvoices,
  getInvoice,
  buildInvoiceHtml
};
