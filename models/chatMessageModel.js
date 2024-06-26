const mongoose = require('mongoose');

const chatMessageSchema = mongoose.Schema({
    chatId: { type: mongoose.Schema.Types.ObjectId, ref: 'chat' },
    sender: { type: mongoose.Schema.Types.ObjectId, ref: 'user' },
    message: { type: String, default: null },
    type: { type: String, enum: ['text', 'bid'], default: 'text' },
    read: { type: Boolean, default: false }
}, {
    versionKey: false,
    timestamps: true
});

module.exports = mongoose.model('chatMessage', chatMessageSchema);
