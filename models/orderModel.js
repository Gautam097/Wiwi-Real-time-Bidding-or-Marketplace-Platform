const mongoose = require('mongoose');

const orderSchema = mongoose.Schema(
    {
        //create it when buyer accepts any bid
        orderID: { type: String, default: null }, // generate random order ID
        product: { type: mongoose.Schema.Types.ObjectId, ref: 'product', default: null },
        buyer: { type: mongoose.Schema.Types.ObjectId, ref: 'user', default: null },
        seller: { type: mongoose.Schema.Types.ObjectId, ref: 'user', default: null },
        amount: { type: Number, default: 0 },
        quantity: { type: Number, default: 0 },
        currency: { type: String, default: 'USD' },
        currencySymbol: { type: String, default: '$' },
        buyerAddress: { type: Object }, //save selected user address here
        status: { type: String, enum: ['placed', 'confirmed', 'packed', 'shipped', 'onTheWay', 'delivered', 'cancelled'], default: 'placed' },
        placedAt: { type: Date, default: Date.now },
        confirmedAt: { type: Date, default: null },
        packedAt: { type: Date, default: null },
        shippedAt: { type: Date, default: null },
        onTheWayAt: { type: Date, default: null },
        deliveredAt: { type: Date, default: null },
        cancelledAt: { type: Date, default: null },
        expectedDeliveryDate: { type: Date, default: null }, // optional
        paymentMethod: { type: mongoose.Schema.Types.ObjectId, ref: 'paymentOption', default: null }
    },
    {
        versionKey: false,
        timestamps: true,
    }
)

module.exports = mongoose.model('order', orderSchema);