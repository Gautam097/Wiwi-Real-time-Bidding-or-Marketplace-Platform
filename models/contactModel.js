const mongoose = require('mongoose');

let contactUsSchema = mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'user' },
    name: { type: String },
    email: { type: String },
    description: { type: String }
}, {
    versionKey: false,
    timestamps: true
});

module.exports = mongoose.model('contact', contactUsSchema);