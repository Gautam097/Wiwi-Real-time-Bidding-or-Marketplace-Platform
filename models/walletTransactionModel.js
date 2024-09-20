const mongoose = require('mongoose');

const walletTransactionSchema = new mongoose.Schema(
    {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: 'user', required: true },
        order: { type: mongoose.Schema.Types.ObjectId, ref: 'order', default: null },
        transactionId: { type: String, default: null },
        amount: { type: Number, required: true },
        currency: { type: String, default: 'USD' },
        currencySymbol: { type: String, default: '$' },
        details: { type: String, default: null },
        type: { type: String, enum: ['DEPOSITED', 'WITHDRAWAL', 'EXPENDITURE', 'EARNING', 'REFUND', 'WITHDRAWAL_REJECTED'], required: true },
        prevBalance: { type: Number, default: 0 },
        newBalance: { type: Number, default: 0 },
        StripeChargeId: { type: String },
        StripeRefundId: { type: String, default: null },
        status: { type: String, enum: ['PENDING', 'COMPLETED', 'FAILED', 'APPROVED', 'REJECTED'], required: true },
        StripeRefundStatus: { type: String, enum: ['succeeded', 'failed', 'InProgress'], default: 'InProgress' }
    },
    {
        versionKey: false,
        timestamps: true,
    }
);
module.exports = mongoose.model('walletTransaction', walletTransactionSchema);