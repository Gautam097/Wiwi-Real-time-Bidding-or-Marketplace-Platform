const mongoose = require('mongoose');

const contactSchema = mongoose.Schema(
    {
        officePlace: { type: String },
        details: [
            {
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

module.exports = mongoose.model('contact', contactSchema);
