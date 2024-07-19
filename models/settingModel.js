const mongoose = require('mongoose');

const settingSchema = new mongoose.Schema({
    App_Settings: {
        Contact_Email: { type: String, default: null },
        Contact_Phone_Number: { type: String, default: null },
        Display_Currency: { type: String, default: null },
        Display_Currency_Code: { type: String, default: null },
        Display_Date_Timezone: { type: String, default: null },
        Display_Country: { type: String, default: null },
        Admin_Commission: { type: Number, default: 0 },
    },
    // Notification_Settings: {
    //     SMS_Notification: { type: Boolean, default: true },
    //     Email_Notification: { type: Boolean, default: true },
    // },
    // Social_Settings: {
    //     Facebook_Follow: { type: String, default: 'facebook.com/' },
    //     Instagram_Follow: { type: String, default: 'instagram.com/' },
    //     Twitter_Follow: { type: String, default: 'twitter.com/' },
    //     Linkedin_Follow: { type: String, default: 'linkedin.com/' },
    // },
    Payment_Settings: {
        Payment_Mode: { type: String, enum: ['Sandbox', 'Live'], default: 'Sandbox' },
        Sandbox: {
            Client_Id: { type: String, default: null },
            Client_Secret: { type: String, default: null }
        },
        Live: {
            Client_Id: { type: String, default: null },
            Client_Secret: { type: String, default: null }
        }
    }
}, {
    versionKey: false,
    timestamps: true
});

settingSchema.set('toObject');
settingSchema.set('toJSON');

module.exports = mongoose.model('setting', settingSchema);