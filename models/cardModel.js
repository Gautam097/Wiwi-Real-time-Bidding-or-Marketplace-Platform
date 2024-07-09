const mongoose = require('mongoose');

const cardSchema = mongoose.Schema({
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'user', required: true },
    cardHolderName: { type: String, required: true },
    cardNumber: { type: String, required: true },
    expiryMonth: { type: Number, required: true },
    expiryYear: { type: Number, required: true },
    cvv: { type: String, required: true },
    cardType: { type: String, required: true },
    tokenOrId: { type: String, required: true }
}, {
    versionKey: false,
    timestamps: true,
});

module.exports = mongoose.model('card', cardSchema);
