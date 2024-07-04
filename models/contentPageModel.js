const mongoose = require('mongoose');

let contentPageSchema = new mongoose.Schema(
    {
    name: { type: String, enum: ["ABOUT_US", "PRIVACY_POLICY", "TERMS_CONDITIONS", "CONTACT_US"], default: '' },
    languageCode: { type: String, default: 'en' },
    content: { type: String, default: '' },
    status: { type: String, enum: ["active", "deleted"], default: "active" }
}, 
{
    versionKey: false,
    timestamps :true
});

module.exports = mongoose.model('ContentPage', contentPageSchema);