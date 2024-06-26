const mongoose = require('mongoose');

const productSchema = mongoose.Schema(
    {
        categoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'category' },
        buyer: { type: mongoose.Schema.Types.ObjectId, ref: 'user', default: null },
        description: { type: String, default: null },
        details: { type: String, default: null },
        quantity: { type: Number, default: 0 },
        imageUrl: { type: String, default: null },
        bids: [{ type: mongoose.Schema.Types.ObjectId, ref: 'bid', default: [] }],
    },
    {
        versionKey: false,
        timestamps: true,
    }
);

module.exports = mongoose.model('product', productSchema);