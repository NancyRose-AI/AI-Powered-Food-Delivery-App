const paymentService = require('../../src/services/user/paymentService');
const Order = require('../../src/models/Order');
const { clearCollections } = require('../helpers/db');

jest.mock('../../src/services/payment/razorpayCore', () => ({
  createOrder: jest.fn().mockResolvedValue({ id: 'rzp_123' }),
  verifyPaymentSignature: jest.fn().mockReturnValue(true)
}));

jest.mock('../../src/services/payment/paymentLogService', () => ({
  createLog: jest.fn().mockResolvedValue({})
}));

jest.mock('../../src/services/payment/invoiceService', () => ({
  generateOrderInvoice: jest.fn().mockResolvedValue({})
}));

jest.mock('../../src/services/restaurant/orderService', () => ({
  emitNewOrderToRestaurant: jest.fn()
}));

describe('paymentService (unit)', () => {
  let user;

  beforeEach(async () => {
    await clearCollections();
    user = { id: '507f1f77bcf86cd799439011' };
  });

  describe('createRazorpayOrder', () => {
    it('initiates razorpay order and logs it', async () => {
      const order = await Order.create({
        userId: user.id,
        restaurantId: '507f1f77bcf86cd799439011',
        total: 500,
        deliveryAddress: 'Test',
        items: []
      });

      const rzOrder = await paymentService.createRazorpayOrder(order);
      expect(rzOrder.id).toBe('rzp_123');
    });
  });

  describe('updateOrderWithPayment', () => {
    it('updates order status to confirmed and logs success', async () => {
      const order = await Order.create({
        userId: user.id,
        restaurantId: '507f1f77bcf86cd799439011',
        total: 500,
        deliveryAddress: 'Test',
        items: []
      });

      const updated = await paymentService.updateOrderWithPayment(order._id, 'pay_123', 'rzp_123');
      expect(updated.status).toBe('confirmed');
      expect(updated.payment.status).toBe('completed');
    });
  });

  describe('handlePaymentFailure', () => {
    it('cancels order and logs failure', async () => {
      const order = await Order.create({
        userId: user.id,
        restaurantId: '507f1f77bcf86cd799439011',
        total: 500,
        deliveryAddress: 'Test',
        items: []
      });

      const updated = await paymentService.handlePaymentFailure(order._id);
      expect(updated.status).toBe('cancelled');
      expect(updated.payment.status).toBe('failed');
    });
  });
});
