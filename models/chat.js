const mongoose = require('mongoose');

const chatSchema = mongoose.Schema({
    conversationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Conversation' },
    sender: { type: mongoose.Schema.Types.ObjectId, ref: 'user' },
    message: { type: String },
    read: { type: Boolean, default: false }
}, {
    versionKey: false,
    timestamps: true
});

module.exports = mongoose.model('Chat', chatSchema);
