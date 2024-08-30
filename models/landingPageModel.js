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
            image: { type: String },
            status: { type: String, enum: ['active', 'inactive'] },
            SocialLinks: [{
                icon: { type: String },
                links: { type: String },
                name: { type: String },
            }],
        },
        sectionSecond: {
            title: { type: String },
            desc: { type: String },
            status: { type: String, enum: ['active', 'inactive'] },
            card: [{
                icon: { type: String },
                title: { type: String },
                desc: { type: String },
            }]
        },
        sectionThird: {
            title: { type: String },
            subTitle: { type: String },
            desc: { type: String },
            status: { type: String, enum: ['active', 'inactive'] },
            btnlink: { type: String },
            image: { type: String },
        },
        sectionFourth: {
            title: { type: String },
            subtitle: { type: String },
            desc: { type: String },
            image: { type: String },
            status: { type: String, enum: ['active', 'inactive'] },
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
            image: { type: String },
            status: { type: String, enum: ['active', 'inactive'] },
        },
        sectionSixth: {
            img: { type: String },
            status: { type: String, enum: ['active', 'inactive'] },
        },
        footer: {
            privacyPolicyLink: { type: String },
            termAndConditionLink: { type: String },
            desc: { type: String },
            status: { type: String, enum: ['active', 'inactive'] },
        }
    },
    {
        versionKey: false,
        timestamps: true,
    }
);

module.exports = mongoose.model('LandingPage', landingPageSchema);