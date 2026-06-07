const mongoose = require('mongoose');

const clearCollections = async (modelNames = []) => {
  const names =
    modelNames.length > 0
      ? modelNames
      : ['User', 'Token', 'Order', 'Cart', 'Restaurant', 'Food', 'PaymentLog', 'Invoice', 'Coupon'];

  for (const name of names) {
    if (mongoose.models[name]) {
      await mongoose.models[name].deleteMany({});
    }
  }
};

module.exports = { clearCollections };
