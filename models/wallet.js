const mongoose = require('mongoose');

const walletSchema = new mongoose.Schema(
    {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: 'user', required: true },
        balance: { type: Number, default: 0, required: true },
        transactions: [{
            type: { type: String, enum: ['add', 'withdraw', 'purchase'], required: true },
            amount: { type: Number, required: true },
            date: { type: Date, default: Date.now },
            details: { type: String },
            paymentMethod: {
                type: { type: String, enum: ['credit_card', 'debit_card', 'paypal'], required: true },
                transactionId: { type: String, required: true },
                status: { type: String, enum: ['pending', 'completed', 'failed'], required: true },
                cardDetails: {
                    cardNumber: { type: String },
                    cardHolderName: { type: String },
                    expiryDate: { type: String },
                    cvv: { type: String }
                },
                payerDetails: {
                    name: { type: String },
                    email: { type: String }
                }
            }
        }]
    },
    {
        versionKey: false,
        timestamps: true,
    }
);
module.exports = mongoose.model('Wallet', walletSchema);