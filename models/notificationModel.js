const mongoose = require('mongoose');

const notificationSchema = mongoose.Schema(
    {
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'user', default: null },
        title: { type: String, default: null },
        message: { type: String, default: null },
        read: { type: Boolean, default: false },
        type: { type: String, enum: ['placeBid', 'bidCancelled', 'updatedBid', 'chatNotify', 'bidReject', 'orderStatusUpdateBySeller', 'orderStatusUpdateBySeller', 'bidAccepted', 'bidNotAccepted'], default: null },
        product: { type: mongoose.Schema.Types.ObjectId, ref: 'product' },
        orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'order' },
        sender: { type: mongoose.Schema.Types.ObjectId, ref: 'user', default: null },
    },
    {
        versionKey: false,
        timestamps: true,
    }
);

module.exports = mongoose.model('notification', notificationSchema);
