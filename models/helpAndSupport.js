const mongoose = require('mongoose');

const helpAndSupportSchema = mongoose.Schema(
    {
        officePlace: { type: String },
        details: [
            {
                address: { type: String },
                email: { type: String },
                telphone: { type: String },
                fax: { type: String },
                officeHours: { type: String },
            }
        ],
    },
    {
        versionKey: false,
        timestamps: true,
    }
);

module.exports = mongoose.model('helpAndSupport', helpAndSupportSchema);
