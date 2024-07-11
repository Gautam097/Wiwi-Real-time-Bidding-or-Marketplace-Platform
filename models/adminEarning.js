const mongoose = require('mongoose');

const adminEarningSchema = mongoose.Schema({
    currency: { type: String, default: 'USD' },
    type: { type: String, enum: ['CREDIT', 'DEBIT'], default: null },
    buyerId: { type: mongoose.Schema.Types.ObjectId, ref: 'user', default: null },
    sellerId: { type: mongoose.Schema.Types.ObjectId, ref: 'user', default: null },
    amount: { type: Number, default: 0 },
    commissionType: { type: String, enum: ['FromBuyer', 'FromSeller'], default: null },
    transactionHistoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'transactionHistory', default: null },
},
{
    versionKey: false,
    timestamps: true,
});

module.exports = mongoose.model('adminEarning', adminEarningSchema);
