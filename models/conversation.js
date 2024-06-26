const mongoose = require('mongoose');

const conversationSchema = mongoose.Schema({
    participants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'user' }],
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'product' }
}, {
    versionKey: false,
    timestamps: true
});

module.exports = mongoose.model('Conversation', conversationSchema);
