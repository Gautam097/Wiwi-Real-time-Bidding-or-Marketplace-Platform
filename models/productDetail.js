const mongoose = require('mongoose');

const productDetailSchema = mongoose.Schema(
    {
        subCategoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'subCategory' },
        brand: { type: String },
        description: { type: String },
        details: { type: String },
        specification: {
            price: { type: Number, min: 0 },
            size: { type: Number, default: null },
            color: { type: Number, default: null },
            storage: { type: String },
        },
        quantity: { type: Number, min: 0 },
        productImage: [{ type: String, default: [] }],
        bidders: [{ type: mongoose.Schema.Types.ObjectId, ref: 'user', default: [] }],
        numberOfBidders: { type: Number, default: 0 }
    },
    {
        versionKey: false,
        timestamps: true,
    }
);

module.exports = mongoose.model('product', productDetailSchema);