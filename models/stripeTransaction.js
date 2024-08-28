const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema(
    {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: 'user', default: null },
        orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'order', default: null },
        amountPay: { type: Number, default: 0 },
        transactionId: { type: String, default: null },
        description: { type: String, default: 'Payment for Products' },
        currency: { type: String, default: 'USD' },
        currencySymbol: { type: String, default: '$' },
        stripePaymentIntentId: { type: String, default: null },
        stripeSessionId: { type: String, default: null },
        stripeSessionUrl: { type: String, default: null },
        status: {
            type: String,
            enum: ['paid', 'success', 'failed', 'pending'],
            default: 'failed'
        },
    },
    {
        versionKey: false,
        timestamps: true
    }
);

module.exports = mongoose.model("stripeTransaction", transactionSchema);
