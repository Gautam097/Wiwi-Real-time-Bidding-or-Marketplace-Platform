const mongoose = require('mongoose');

const bidSchema = mongoose.Schema(
    {
        product: { type: mongoose.Schema.Types.ObjectId, ref: 'product', default: null },
        bidder: { type: mongoose.Schema.Types.ObjectId, ref: 'user', default: null },
        receiver: { type: mongoose.Schema.Types.ObjectId, ref: 'user', default: null },
        order: { type: mongoose.Schema.Types.ObjectId, ref: 'order', default: null },
        bidAmount: { type: Number, default: 0 },
        currency: { type: String, default: 'USD' },
        currencySymbol: { type: String, default: '$' },
        status: { type: String, enum: ['sent', 'accepted', 'rejected', 'cancelled', 'not_accepted'], default: 'sent' }
    },
    {
        versionKey: false,
        timestamps: true,
    }
)

module.exports = mongoose.model('bid', bidSchema);