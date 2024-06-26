var mongoose = require('mongoose');

var paymentOptionSchema = mongoose.Schema({
    customerId:             { type: String, default: null },
    type:                   { type: String, enum: ['card', 'bankAccount'], default: 'card' },
    logo:                   { type: String, default: null },
    name:                   { type: String, default: null },
    lastd:                  { type: String, default: null },
    tokenOrId:              { type: String, default: null },
    details:                { type: String, default: null },
});
module.exports = mongoose.model('paymentOption', paymentOptionSchema);