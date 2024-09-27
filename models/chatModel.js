const mongoose = require('mongoose');

const chatSchema = mongoose.Schema(
    {
        buyerId: { type: mongoose.Schema.Types.ObjectId, ref: 'user' },
        sellerId: { type: mongoose.Schema.Types.ObjectId, ref: 'user' },
        productId: { type: mongoose.Schema.Types.ObjectId, ref: 'product' },
        status: { type: String, enum: ['active', 'inactive'], default: 'active' },
        lastMessage: { type: String, default: null },
        buyerUnreadCount: { type: Number, default: 0 },
        sellerUnreadCount: { type: Number, default: 0 },
    },
    {
        versionKey: false,
        timestamps: true
    });

module.exports = mongoose.model('chat', chatSchema);
