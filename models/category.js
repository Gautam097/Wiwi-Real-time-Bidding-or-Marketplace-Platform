const mongoose = require('mongoose');

const categorySchema =  mongoose.Schema(
    {
        name : {type: String},
        status : {type : String, enum : ['active', 'inactive']},
    },
    {
        versionKey: false,
        timestamps: true,
    }
);

module.exports = mongoose.model('category', categorySchema);