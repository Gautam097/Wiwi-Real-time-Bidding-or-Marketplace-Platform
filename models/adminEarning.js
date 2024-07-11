const mongoose = require('mongoose');

const adminEarningSchema = mongoose.Schema({
    buyer: { type: mongoose.Schema.Types.ObjectId, ref: 'user', default: null },
    seller: { type: mongoose.Schema.Types.ObjectId, ref: 'user', default: null },
    order: { type: mongoose.Schema.Types.ObjectId, ref: 'order', required: true },
    amount: { type: Number, default: 0 },
    currency: { type: String, default: 'USD' },
    currencySymbol: { type: String, default: '$' }
},
{
    versionKey: false,
    timestamps: true,
});

module.exports = mongoose.model('adminEarning', adminEarningSchema);
