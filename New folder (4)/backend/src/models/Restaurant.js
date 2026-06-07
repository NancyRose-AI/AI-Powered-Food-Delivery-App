const mongoose = require('mongoose');

const restaurantSchema = new mongoose.Schema(
  {
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    name: { type: String, required: true, trim: true },
    description: { type: String },
    rating: { type: Number, default: 4.5, min: 0, max: 5 },
    reviews: { type: Number, default: 0 },
    cuisines: [String],
    image: { type: String },
    deliveryTime: { type: Number, default: 30 },
    minPrepTime: { type: Number, default: 0 },
    maxPrepTime: { type: Number, default: 0 },
    deliveryFee: { type: Number, default: 40 },
    minOrder: { type: Number, default: 100 },
    isOpen: { type: Boolean, default: true },
    address: { type: String },
    coordinates: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point'
      },
      coordinates: {
        type: [Number],
        default: [0, 0],
        validate: {
          validator(value) {
            return Array.isArray(value) && value.length === 2 && value.every((n) => typeof n === 'number');
          },
          message: 'Coordinates must be [longitude, latitude]'
        }
      }
    },
    tags: [String],
    phone: { type: String },
    email: { type: String },
    status: { type: String, enum: ['active', 'inactive'], default: 'active' },
    offer: {
      isActive: { type: Boolean, default: false },
      discount: { type: Number, default: 0 }
    }
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

restaurantSchema.virtual('menu', {
  ref: 'Food',
  localField: '_id',
  foreignField: 'restaurantId'
});

restaurantSchema.index({ ownerId: 1 });
restaurantSchema.index({ coordinates: '2dsphere' });
restaurantSchema.index({ name: 'text', description: 'text', cuisines: 'text', tags: 'text' });

restaurantSchema.pre('validate', function(next) {
  if (!this.coordinates || !Array.isArray(this.coordinates.coordinates) || this.coordinates.coordinates.length !== 2) {
    this.coordinates = { type: 'Point', coordinates: [0, 0] };
  }
  next();
});

module.exports = mongoose.model('Restaurant', restaurantSchema);
