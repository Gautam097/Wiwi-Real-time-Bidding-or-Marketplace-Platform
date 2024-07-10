const mongoose = require('mongoose');

const walletTransactionSchema = new mongoose.Schema(
    {
        fromUser: { type: mongoose.Schema.Types.ObjectId, ref: 'user', required: true },
        toUser: { type: mongoose.Schema.Types.ObjectId, ref: 'user', required: true },
        order: { type: mongoose.Schema.Types.ObjectId, ref: 'order', required: true },
        orderIdGeneratedByPaypal: { type: String, default: null },
        transactionId: { type: String, required: true },
        amount: { type: Number, required: true },
        currency: { type: String, default: 'USD' },
        currencySymbol: { type: String, default: '$' },
        details: { type: String, default: null },
        type: { type: String, enum: ['credit', 'debit', 'withDraw'], required: true },
        prevBalance: { type: Number, default: 0 },
        newBalance: { type: Number, default: 0 },
        status: { type: String, enum: ['pending', 'completed', 'failed'], required: true },
    },
    {
        versionKey: false,
        timestamps: true,
    }
);
module.exports = mongoose.model('walletTransaction', walletTransactionSchema);