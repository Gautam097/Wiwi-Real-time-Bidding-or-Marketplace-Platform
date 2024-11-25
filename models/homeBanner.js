const mongoose = require('mongoose');

const homeBannerSchema = mongoose.Schema({
    image: { type: String },
    offer: { type: String },
    title: { type: String },
    description: { type: String },
    status: { type: String, enum: ['active', 'inactive'], default: 'active' },
},
    {
        versionKey: false,
        timestamps: true,
    }
);

module.exports = mongoose.model('homeBanner', homeBannerSchema);