const mongoose = require('mongoose');

let subCategorySchema = mongoose.Schema(
    {
        name : {type : String},
        categoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'category', default: null },
        status : {type : String, enum : ['active', 'inactive'], default: 'active'}

    },
    {
        versionKey: false,
        timestamps: true
    }
)

module.exports = mongoose.model('subCategory', subCategorySchema);