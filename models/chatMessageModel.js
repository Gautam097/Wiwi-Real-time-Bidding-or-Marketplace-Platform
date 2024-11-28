const mongoose = require('mongoose');

const chatMessageSchema = mongoose.Schema({
    chatId: { type: mongoose.Schema.Types.ObjectId, ref: 'chat' },
    buyerId: { type: mongoose.Schema.Types.ObjectId, ref: 'user' },
    sellerId: { type: mongoose.Schema.Types.ObjectId, ref: 'user' },
    message: { type: String, default: null },
    type: { type: String, enum: ['text', 'bid', 'image', 'video', 'audio'], default: 'text' },
    image: { type: String },
    video: { type: String },
    audio: { type: String },
    bid: { type: String },
    read: { type: Boolean, default: false },
    sentBy: { type: String, enum: ['buyer', 'seller'], default: null }
}, {
    versionKey: false,
    timestamps: true
});

module.exports = mongoose.model('chatMessage', chatMessageSchema);
