const mongoose = require('mongoose');

const walletSchema = new mongoose.Schema(
    {
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'user', required: true },
        balance: { type: Number, default: 0, required: true },
        transactions: [{
            type: { type: String, enum: ['credit', 'debit'], required: true },
            details: { type: String },
            amount: { type: Number, required: true },
            date: { type: Date, default: Date.now },
            transactionId: { type: String, required: true },
            status: { type: String, enum: ['pending', 'completed', 'failed'], required: true },
        }]
    },
    {
        versionKey: false,
        timestamps: true,
    }
);
module.exports = mongoose.model('wallet', walletSchema);