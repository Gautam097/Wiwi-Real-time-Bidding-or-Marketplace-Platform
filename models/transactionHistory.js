const mongoose = require('mongoose');

const transactionHistorySchema = mongoose.Schema({
    currency: { type: String, default: 'USD' },
    type: { type: String, enum: ['CREDIT', 'DEBIT'], default: null },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'user', default: null },
    amount: { type: Number, default: 0 },
    transactionType: { type: String, enum: ['FromBuyer', 'FromSeller'], default: null },
    transactionId: { type: String, default: null }, // I am saving here that is created by PayPal
},
{
    versionKey: false,
    timestamps: true,
});

module.exports = mongoose.model('transactionHistory', transactionHistorySchema);
