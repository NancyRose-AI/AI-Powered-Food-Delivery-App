const Razorpay = require('razorpay');

let client = null;

const getRazorpayClient = () => {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  
  if (!keyId || !keySecret || keyId === 'rzp_test_your_key_id') {
    console.warn('Razorpay keys are not configured or still using placeholders');
    return null;
  }
  
  if (!client) {
    try {
      client = new Razorpay({ key_id: keyId, key_secret: keySecret });
      console.log('Razorpay client initialized successfully');
    } catch (err) {
      console.error('Failed to initialize Razorpay client:', err.message);
      return null;
    }
  }
  return client;
};

module.exports = { getRazorpayClient };
