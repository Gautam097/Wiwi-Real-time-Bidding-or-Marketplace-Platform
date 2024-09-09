const mongoose = require('mongoose');

const onboardingSchema = mongoose.Schema({
    image: { type: String },
    title: { type: String },
    subTitle: { type: String },
    status: { type: String, enum: ['active', 'inactive'], default: 'active' },
},
    {
        versionKey: false,
        timestamps: true,
    }
);

module.exports = mongoose.model('onboarding', onboardingSchema);