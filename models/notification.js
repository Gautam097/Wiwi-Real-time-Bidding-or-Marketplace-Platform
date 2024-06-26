const mongoose = require('mongoose');

const notificationSchema = mongoose.Schema(
    {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        type: { type: String, enum: ['info', 'warning', 'error', 'success'] },
        title: { type: String },
        message: { type: String },
        read: { type: Boolean, default: false },
        metadata: { type: mongoose.Schema.Types.Mixed }, // I am using this for storing addtional information like  { orderId: '12345' }
    },
    {
        versionKey: false,
        timestamps: true,
    }
);

module.exports = mongoose.model('Notification', notificationSchema);
