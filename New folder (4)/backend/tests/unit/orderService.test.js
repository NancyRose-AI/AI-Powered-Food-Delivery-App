const orderService = require('../../src/services/user/orderService');
const Order = require('../../src/models/Order');
const Cart = require('../../src/models/Cart');
const Restaurant = require('../../src/models/Restaurant');
const Food = require('../../src/models/Food');
const { clearCollections } = require('../helpers/db');

// Mock restaurant orderService to avoid side effects
jest.mock('../../src/services/restaurant/orderService', () => ({
  emitNewOrderToRestaurant: jest.fn()
}));

describe('orderService (unit)', () => {
  let user;

  beforeEach(async () => {
    await clearCollections();
    user = { id: '507f1f77bcf86cd799439011' };
  });

  describe('createOrder', () => {
    it('throws error when cart is empty', async () => {
      await expect(orderService.createOrder(user.id, { deliveryAddress: 'Test' }))
        .rejects.toThrow(/cart is empty/i);
    });

    it('creates order and clears cart', async () => {
      const restaurant = await Restaurant.create({ name: 'Test Rest', ownerId: user.id });
      const food = await Food.create({ name: 'Burger', price: 100, restaurantId: restaurant._id });
      
      await Cart.create({
        userId: user.id,
        restaurantId: restaurant._id,
        items: [{ foodId: food._id, price: 100, quantity: 2 }],
        subtotal: 200,
        deliveryFee: 40
      });

      const order = await orderService.createOrder(user.id, {
        deliveryAddress: '123 Street',
        paymentMethod: 'cod'
      });

      expect(order.total).toBe(250); // 200 + 40 + 10(tax)
      expect(order.status).toBe('pending');
      
      const cartAfter = await Cart.findOne({ userId: user.id });
      expect(cartAfter).toBeNull();
    });
  });

  describe('rateOrder', () => {
    it('updates order rating and review', async () => {
      const order = await Order.create({
        userId: user.id,
        restaurantId: '507f1f77bcf86cd799439011',
        total: 100,
        deliveryAddress: 'Test',
        items: []
      });

      const updated = await orderService.rateOrder(order._id, 5, 'Excellent!');
      expect(updated.rating).toBe(5);
      expect(updated.review).toBe('Excellent!');
    });
  });
});
