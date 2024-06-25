const mongoose = require('mongoose');

const brandSchema = mongoose.Schema({
    brandName : {type: String},
    status : {type : String, enum : ['active', 'inactive']},
    subCategoryId : {type: mongoose.Schema.Types.ObjectId, ref :'subCategory'}

},
{
    versionKey : false,
    timestamps : true
}
);

module.exports = mongoose.model('brand', brandSchema);