const mongoose = require('mongoose');

const chatSchema = mongoose.Schema({
    buyer: { type: mongoose.Schema.Types.ObjectId, ref: 'user' },
    seller: { type: mongoose.Schema.Types.ObjectId, ref: 'user' },
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'product' },
    status: { type: String, enum: ['active', 'complete'], default: 'active' },
    lastMessage: { type: String, default: null },
}, {
    versionKey: false,
    timestamps: true
});

module.exports = mongoose.model('chat', chatSchema);
