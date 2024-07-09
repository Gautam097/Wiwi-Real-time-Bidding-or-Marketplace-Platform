const mongoose = require('mongoose');

const cardSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'user' },
    cardType: { type: String, enum: ['visa', 'mastercard'] },
    cardNumber: { type: String },
    expiryDate: { type: String },
    cvv: { type: String },
    cardHolderName: { type: String },
}, {
    versionKey: false,
    timestamps: true,
});

module.exports = mongoose.model('card', cardSchema);
