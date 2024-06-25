const mongoose = require('mongoose');

const productOrderSchema = mongoose.Schema(
    {
        productId: { type: mongoose.Schema.Types.ObjectId, ref: 'product', default: null },
        orderBy: { type: mongoose.Schema.Types.ObjectId, ref: 'user' },
        shippingAddress: { type: String },
        paymentMethod: {
            method: { type: String, required: true }, // 'credit card', 'PayPal', 'upi'
            transactionId: { type: String, required: true },
            status: { type: String, enum: ['pending', 'completed', 'failed'] },
            payerDetails: {
                name: { type: String },
                email: { type: String },
            },
        },
        orderDate: { type: Date },
        deliverDate: { type: Date },
        status: { type: String, enum: ['payment_Done', 'on_Way', 'delivered'] },
        trackingDetails: { type: String, enum: ['order_Placed', 'order_Confirmed', 'order_Packed', 'order_Delivered'] },

    },
    {
        versionKey: false,
        timestamps: true,
    }
)

module.exports = mongoose.model('productOrder', productOrderSchema);