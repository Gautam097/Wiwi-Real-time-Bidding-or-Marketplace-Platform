const mongoose = require('mongoose');

const notificationSchema = mongoose.Schema(
    {
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'user' },
        title: { type: String, default: null },
        message: { type: String, default: null },
        read: { type: Boolean, default: false },
        type: { type: String, enum: ['product', 'bid', 'message'], default: null },
        product: { type: mongoose.Schema.Types.ObjectId, ref: 'product' },
        sender: { type: mongoose.Schema.Types.ObjectId, ref: 'user' },
    },
    {
        versionKey: false,
        timestamps: true,
    }
);

module.exports = mongoose.model('Notification', notificationSchema);
