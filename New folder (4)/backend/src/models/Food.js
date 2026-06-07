const mongoose = require('mongoose');

const foodSchema = new mongoose.Schema(
  {
    restaurantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true },
    name: { type: String, required: true, trim: true },
    description: { type: String },
    price: { type: Number, required: true },
    image: { type: String },
    category: { type: String },
    rating: { type: Number, default: 4.5 },
    reviews: { type: Number, default: 0 },
    isVegetarian: { type: Boolean, default: false },
    spiceLevel: { type: String, enum: ['mild', 'medium', 'spicy'], default: 'mild' },
    preparationTime: { type: Number, default: 15 },
    tags: [String],
    isAvailable: { type: Boolean, default: true },
    trackInventory: { type: Boolean, default: true },
    stock: { type: Number, default: 100, min: 0 },
    lowStockThreshold: { type: Number, default: 10 }
  },
  { timestamps: true }
);

foodSchema.index({ restaurantId: 1, name: 'text', category: 1 });

const updateRestaurantPrepTimes = async (restaurantId) => {
  const Restaurant = mongoose.model('Restaurant');
  const Food = mongoose.model('Food');
  const foods = await Food.find({ restaurantId });
  if (foods.length === 0) {
    await Restaurant.findByIdAndUpdate(restaurantId, { minPrepTime: 0, maxPrepTime: 0 });
    return;
  }
  const times = foods.map(f => f.preparationTime);
  const minPrepTime = Math.min(...times);
  const maxPrepTime = Math.max(...times);
  await Restaurant.findByIdAndUpdate(restaurantId, { minPrepTime, maxPrepTime });
};

foodSchema.post('save', async function(doc) {
  await updateRestaurantPrepTimes(doc.restaurantId);
});

foodSchema.post('deleteOne', { document: true, query: false }, async function(doc) {
  await updateRestaurantPrepTimes(doc.restaurantId);
});

module.exports = mongoose.model('Food', foodSchema);
