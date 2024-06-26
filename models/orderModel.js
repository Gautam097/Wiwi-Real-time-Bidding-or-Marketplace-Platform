const mongoose = require('mongoose');

const orderSchema = mongoose.Schema(
    {
        product: { type: mongoose.Schema.Types.ObjectId, ref: 'product', default: null },
        buyer: { type: mongoose.Schema.Types.ObjectId, ref: 'user', default: null },
        seller: { type: mongoose.Schema.Types.ObjectId, ref: 'user', default: null },
        amount: { type: Number, default: 0 },
        quantity: { type: Number, default: 0 },
        buyerAddress: { type: Object, default: null }, //save selected user address here
        status: { type: String, enum: ['placed', 'confirmed', 'packed', 'shipped', 'inTransit', 'delivered'], default: 'placed' },
        placedAt: { type: Date, default: Date.now },
        confirmedAt: { type: Date, default: null },
        packedAt: { type: Date, default: null },
        shippedAt: { type: Date, default: null },
        deliveredAt: { type: Date, default: null },
        expectedDeliveryDate: { type: Date, default: null }, // optional
    },
    {
        versionKey: false,
        timestamps: true,
    }
)

module.exports = mongoose.model('order', orderSchema);