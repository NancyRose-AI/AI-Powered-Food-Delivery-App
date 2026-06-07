const mongoose = require('mongoose');

const chatRoomSchema = new mongoose.Schema(
  {
    roomKey: { type: String, required: true, unique: true },
    type: { type: String, enum: ['order', 'restaurant', 'support'], default: 'restaurant' },
    orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order' },
    restaurantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant' },
    participants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    lastMessage: { type: String },
    lastMessageAt: { type: Date }
  },
  { timestamps: true }
);

chatRoomSchema.index({ participants: 1 });
chatRoomSchema.index({ restaurantId: 1, type: 1 });

module.exports = mongoose.model('ChatRoom', chatRoomSchema);
