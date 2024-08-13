const mongoose = require('mongoose');

const categorySchema = mongoose.Schema(
    {
        name: { type: String, default: null },
        categoryImage: { type: String, default: null },
        status: { type: String, enum: ['active', 'inactive', 'deleted'], default: 'active' },
        parentId: { type: String, default: null },
        parentDetails: { type: mongoose.Schema.Types.ObjectId, ref: 'category', default: null },
        subCategories : [{type:mongoose.Schema.Types.ObjectId, ref: 'category', default: null}]
    },
    {
        versionKey: false,
        timestamps: true,
    }
);

module.exports = mongoose.model('category', categorySchema);