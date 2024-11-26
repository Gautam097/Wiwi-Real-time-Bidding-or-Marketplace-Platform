const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema(
    {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: 'user', default: null },
        orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'order', default: null },
        bidId: { type: mongoose.Schema.Types.ObjectId, ref: 'bid', default: null },
        subscriptionPlanId: { type: mongoose.Schema.Types.ObjectId, ref: 'subscriptionPlan', default: null },
        customerEmail: { type: String, default: null },
        amountPay: { type: Number, default: 0 },
        transactionId: { type: String, default: null },
        description: { type: String, default: 'Payment for Products' },
        currency: { type: String, default: 'USD' },
        currencySymbol: { type: String, default: '$' },
        stripeSubscriptionId: { type: String, default: null },
        stripeInvoiceId: { type: String, default: null },
        stripeSessionId: { type: String, default: null },
        stripeSessionUrl: { type: String, default: null },
        stripeChargeId: { type: String, default: null },
        stripePaymentIntentId: { type: String, default: null },
        startTime: { type: Date, default: null },
        endTime: { type: Date, default: null },
        transactionType: { type: String, enum: ['subscription', 'orderPay', 'null'], default: 'null' },
        status: {
            type: String,
            enum: ['paid', 'success', 'failed', 'pending', 'refunded'],
            default: 'failed'
        },
    },
    {
        versionKey: false,
        timestamps: true
    }
);

transactionSchema.index({ userId: 1, subscriptionPlanId: 1, stripePaymentIntentId: 1, stripeInvoiceId: 1 });

module.exports = mongoose.model("transaction", transactionSchema);
