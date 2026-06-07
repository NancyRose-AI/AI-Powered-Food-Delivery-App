const User = require('../../models/User');

const getPaymentMethods = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    res.json({ success: true, data: user.paymentMethods || [] });
  } catch (error) {
    next(error);
  }
};

const addPaymentMethod = async (req, res, next) => {
  try {
    const { type, provider, last4, upiId, tokenId } = req.body;
    
    if (!type || !['card', 'upi', 'wallet'].includes(type)) {
      return res.status(400).json({ success: false, message: 'Invalid payment method type' });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Check for duplicates
    let isDuplicate = false;
    user.paymentMethods.forEach((method) => {
      if (type === 'card' && method.type === 'card' && method.last4 === last4 && method.provider === provider) {
        isDuplicate = true;
      }
      if (type === 'upi' && method.type === 'upi' && method.upiId === upiId) {
        isDuplicate = true;
      }
    });

    if (isDuplicate) {
      return res.status(400).json({ success: false, message: 'Payment method already exists' });
    }

    const isDefault = user.paymentMethods.length === 0;

    const newMethod = {
      type,
      provider,
      last4,
      upiId,
      tokenId,
      isDefault
    };

    user.paymentMethods.push(newMethod);
    await user.save();

    res.status(201).json({ success: true, message: 'Payment method added', data: user.paymentMethods });
  } catch (error) {
    next(error);
  }
};

const deletePaymentMethod = async (req, res, next) => {
  try {
    const { id } = req.params;
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const methodIndex = user.paymentMethods.findIndex(m => m._id.toString() === id);
    if (methodIndex === -1) {
      return res.status(404).json({ success: false, message: 'Payment method not found' });
    }

    const wasDefault = user.paymentMethods[methodIndex].isDefault;
    user.paymentMethods.splice(methodIndex, 1);

    // If we deleted the default and there are remaining methods, make the first one default
    if (wasDefault && user.paymentMethods.length > 0) {
      user.paymentMethods[0].isDefault = true;
    }

    await user.save();
    res.json({ success: true, message: 'Payment method deleted', data: user.paymentMethods });
  } catch (error) {
    next(error);
  }
};

const setDefaultPaymentMethod = async (req, res, next) => {
  try {
    const { id } = req.params;
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const methodExists = user.paymentMethods.some(m => m._id.toString() === id);
    if (!methodExists) {
      return res.status(404).json({ success: false, message: 'Payment method not found' });
    }

    user.paymentMethods.forEach((method) => {
      method.isDefault = method._id.toString() === id;
    });

    await user.save();
    res.json({ success: true, message: 'Default payment method updated', data: user.paymentMethods });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPaymentMethods,
  addPaymentMethod,
  deletePaymentMethod,
  setDefaultPaymentMethod
};
