const mongoose = require('mongoose');

const bidSchema = mongoose.Schema(
    {
        product: { type: mongoose.Schema.Types.ObjectId, ref: 'product', default: null },
        bidder: { type: mongoose.Schema.Types.ObjectId, ref: 'user', default: null },
        receiver: { type: mongoose.Schema.Types.ObjectId, ref: 'user', default: null },
        orderID: { type: mongoose.Schema.Types.ObjectId, ref: 'order', default: null  },
        bidAmount: { type: Number, default: 0 },
        status: { type: String, enum: ['sent', 'accepted', 'rejected'], default: 'sent' }
    },
    {
        versionKey: false,
        timestamps: true,
    }
)

module.exports = mongoose.model('bid', bidSchema);