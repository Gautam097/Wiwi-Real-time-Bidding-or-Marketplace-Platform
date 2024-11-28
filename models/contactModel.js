const mongoose = require('mongoose');

let contactUsSchema = mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'user', default: null },
    subject: { type: String, default: null },
    description: { type: String, default: null }
}, {
    versionKey: false,
    timestamps: true
});

module.exports = mongoose.model('contact', contactUsSchema);