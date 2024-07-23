const mongoose = require('mongoose');

const walletTransactionSchema = new mongoose.Schema(
    {
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'user', required: true },
        order: { type: mongoose.Schema.Types.ObjectId, ref: 'order', default: null },
        paypalOrderId: { type: String, default: null },
        paypalTransactionId: { type: String, default: null },
        transactionId: { type: String, required: true },
        amount: { type: Number, required: true },
        currency: { type: String, default: 'USD' },
        currencySymbol: { type: String, default: '$' },
        details: { type: String, default: null },
        type: { type: String, enum: ['deposit', 'withdrawal', 'expenditure', 'earning'], required: true },
        prevBalance: { type: Number, default: 0 },
        newBalance: { type: Number, default: 0 },
        status: { type: String, enum: ['PENDING', 'COMPLETED', 'FAILED', 'APPROVED', 'REJECTED'], required: true },
    },
    {
        versionKey: false,
        timestamps: true,
    }
);
module.exports = mongoose.model('walletTransaction', walletTransactionSchema);