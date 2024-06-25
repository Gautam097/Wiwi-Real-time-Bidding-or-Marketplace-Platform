const mongoose = require('mongoose');

let contactUsSchema = mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'user' },
    name: { type: String },
    email: { type: String },
    description: { type: String },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date }
}, {
    versionKey: false
});

module.exports = mongoose.model('contact', contactUsSchema);