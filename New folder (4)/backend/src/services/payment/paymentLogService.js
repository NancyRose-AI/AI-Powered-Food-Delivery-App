const PaymentLog = require('../../models/PaymentLog');

const createLog = async (data) => PaymentLog.create(data);

const listLogs = async (userId, { page = 1, limit = 20, type, status } = {}) => {
  const filter = { userId };
  if (type) filter.type = type;
  if (status) filter.status = status;
  const skip = (page - 1) * limit;
  const [logs, total] = await Promise.all([
    PaymentLog.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    PaymentLog.countDocuments(filter)
  ]);
  return { logs, total, pages: Math.ceil(total / limit) };
};

const getLogByPaymentId = (razorpayPaymentId) => PaymentLog.findOne({ razorpayPaymentId });

module.exports = { createLog, listLogs, getLogByPaymentId };
