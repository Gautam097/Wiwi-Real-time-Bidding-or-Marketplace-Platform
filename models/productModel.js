const mongoose = require('mongoose');

const productSchema = mongoose.Schema(
    {
        categoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'category' },
        buyer: { type: mongoose.Schema.Types.ObjectId, ref: 'user', default: null },
        title: { type: String, default: null },
        description: { type: String, default: null },
        // price: { type: Number, default: 0 },
        currency: { type: String, default: 'USD' },
        currencySymbol: { type: String, default: '$' },
        quantity: { type: Number, default: 0 },
        // priceEachQuantity: { type: Number, default: 0 },
        images: [{ type: String, default: null }],
        features: [{ type: String, default: [] }],
        bids: [{ type: mongoose.Schema.Types.ObjectId, ref: 'bid', default: [] }],
        productAvailable: { type: Boolean, enum: [true, false], default: true },
        startingBid: { type: Number, default: 0 },
        latestBid: { type: Number, default: 0 }
    },
    {
        versionKey: false,
        timestamps: true,
    }
);

module.exports = mongoose.model('product', productSchema);