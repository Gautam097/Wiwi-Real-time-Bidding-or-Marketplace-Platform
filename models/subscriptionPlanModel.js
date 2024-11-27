const mongoose = require('mongoose');

let subscriptionPlanSchema = new mongoose.Schema(
    {
        name: { type: String, default: null },
        price: { type: Number, default: 0 },
        planType: { type: String, enum: ['days', 'week', 'month', 'year'], default: 'days' },
        trialCount: { type: Number, default: 0 },
        totalBidOffer: { type: Number, default: 0 },
        // bidOfferPerDay: { type: Number, default: 0 },
        currency: { type: String, default: 'USD' },
        currencySymbol: { type: String, default: '$' },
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