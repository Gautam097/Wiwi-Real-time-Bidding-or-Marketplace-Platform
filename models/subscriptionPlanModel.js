const mongoose = require('mongoose');

let subscriptionPlanSchema = new mongoose.Schema(
    {
        name: { type: String, default: null },
        price: { type: Number, default: 0 },
        trialCount: { type: Number, default: 0 },
        totalBidOffer: { type: Number, default: 0 },
        currency: { type: String, default: null },
        currencySymbol: { type: String, default: null },
        dayCount: { type: Number, default: 0 },
        description: { type: String, default: null },
        status: { type: String, enum: ['active', 'inactive', 'deleted'], default: 'active' },
        stripeProductId: { type: String, default: null },
        stripePriceId: { type: String, default: null }
    },
    {
        versionKey: false,
        timestamps: true
    }
);
subscriptionPlanSchema.index({ name: 1, status: 1 });

module.exports = mongoose.model("subscriptionPlan", subscriptionPlanSchema);