const mongoose = require('mongoose');

const landingPageSchema = mongoose.Schema(
    {
        languageId: {
            type: mongoose.Schema.ObjectId,
            ref: 'language', default: null
        },
        languageCode: { type: String, enum: ['en', 'es'], default: 'en' },
        logo: { type: String },
        appleStoreLink: { type: String },
        googlePlayStoreLink: { type: String },
        sectionFirst: {
            title: { type: String },
            subTitle: { type: String },
            desc: { type: String },
            logo: { type: String },
            status: { type: String, enum: ['active', 'inactive'], default: 'active' },
            SocialLinks: [{
                logo: { type: String },
                links: { type: String },
                name: { type: String },
            }],
        },
        sectionSecond: {
            title: { type: String },
            desc: { type: String },
            status: { type: String, enum: ['active', 'inactive'], default: 'active' },
            card: [{
                logo: { type: String },
                title: { type: String },
                desc: { type: String },
            }]
        },
        sectionThird: {
            title: { type: String },
            subTitle: { type: String },
            desc: { type: String },
            status: { type: String, enum: ['active', 'inactive'], default: 'active' },
            btnlink: { type: String },
            logo: { type: String },
        },
        sectionFourth: {
            title: { type: String },
            subtitle: { type: String },
            desc: { type: String },
            logo: { type: String },
            status: { type: String, enum: ['active', 'inactive'], default: 'active' },
            featureList: [
                {
                    title: { type: String },
                    desc: { type: String },
                }
            ],
            learnMore: { type: String }
        },
        sectionFifth: {
            title: { type: String },
            logo: { type: String },
            status: { type: String, enum: ['active', 'inactive'], default: 'active' },
        },
        sectionSixth: {
            logo: { type: String },
            status: { type: String, enum: ['active', 'inactive'], default: 'active' },
            title: { type: String },
            subTitle: { type: String },
            sideLogo: { type: String },
        },
        footer: {
            privacyPolicyLink: { type: String },
            termAndConditionLink: { type: String },
            desc: { type: String },
            status: { type: String, enum: ['active', 'inactive'], default: 'active' },
        }
    },
    {
        versionKey: false,
        timestamps: true,
    }
);

module.exports = mongoose.model('LandingPage', landingPageSchema);