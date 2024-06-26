const mongoose = require('mongoose');

const helpAndSupportSchema = mongoose.Schema(
    {
        offices: [
            {
                place: { type: String },
                address: { type: String },
                email: { type: String },
                telphone: { type: Number },
                fax: { type: Number },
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
