const mongoose = require('mongoose');

let languageSchema = mongoose.Schema({
    languageName: { type: String, default: null },
    languageNativeName: { type: String, default: null },
    localeCode: { type: String, trim: true },
    languageCode: { type: String, default: null, unique: true, trim: true, lowercase: true },
    flagUrl: { type: String, default: null },
    countryCode: { type: String, default: null },
    countryName: { type: String, default: null },
    RTL: { type: String, enum: ["yes", "no"], default: "no" },
    status: { type: String, enum: ["active", "inactive"], default: "active" },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
}, {
    versionKey: false
});

languageSchema.index({ languageName: 1, status: 1 });

module.exports = mongoose.model("language", languageSchema);