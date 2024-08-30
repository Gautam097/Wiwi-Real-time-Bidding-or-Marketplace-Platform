const mongoose = require('mongoose');

const sellerSubscriptionSchema = new mongoose.Schema({
    subscriptionPlanId: { type: mongoose.Schema.Types.ObjectId, ref: 'subscriptionPlan', default: null },
    sellerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    boughtAt: { type: Date, default: Date.now },
    expiryAt: { type: Date, default: null },
    cancelledAt: { type: Date, default: null },
    status: { type: String, enum: ["pending", "active", "cancelled"], default: "pending" },
    paymentStatus: { type: String, enum: ["pending", "success", "failed"], default: "pending" },
    stripeSubscriptionId: { type: String, default: null },

}, {
    version: false,
    timestamps: true
});

sellerSubscriptionSchema.index({ sellerId: 1, subscriptionPlanId: 1 });

module.exports = mongoose.model('sellerSubscription', sellerSubscriptionSchema);