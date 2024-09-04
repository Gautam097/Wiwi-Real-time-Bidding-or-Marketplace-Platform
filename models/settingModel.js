const mongoose = require('mongoose');

const settingSchema = mongoose.Schema({
    BidWithoutSubscription: {
        BidCount: { type: Number, default: null },
    },
    App_Settings: {
        Admin_Country: { type: String, default: null },
        Admin_Currency_Code: { type: String, default: null },
        Admin_Currency: { type: String, default: null },
        Admin_TimeZone: { type: String, default: null },
        Copy_Right_Mail: { type: String, default: null },
        Admin_Email_Address: { type: String, default: null },
        Admin_Phone_Number: { type: String, default: null },
        Admin_Secondary_Phone_Number: { type: String, default: null },
        Contact_Email: { type: String, default: null },
        Display_Currency: { type: String, default: null },
        Display_Currency_Code: { type: String, default: null },
        Display_Date_Timezone: { type: String, default: null }
    },
    Notification_Settings: {
        SMS_Notification: { type: Boolean, default: true },
        Email_Notification: { type: Boolean, default: true },
    },
    Social_Settings: {
        Facebook_Follow: { type: String, default: 'facebook.com/' },
        Instagram_Follow: { type: String, default: 'instagram.com/' },
        Twitter_Follow: { type: String, default: 'twitter.com/' },
        Linkedin_Follow: { type: String, default: 'linkdin.com/' },
    },
    MailChimpKeys: {
        ApiKey: { type: String, default: null },
        Server: { type: String, default: null },
        List_Id: { type: String, default: null },
    },
    Payment_Settings: {
        Payment_Mode: { type: String, enum: ['Sandbox', 'Live'], default: 'Sandbox' },
        Sandbox: {
            Secret_Key: { type: String, default: null },
            Publishable_Key: { type: String, default: null }
        },
        Live: {
            Secret_Key: { type: String, default: null },
            Publishable_Key: { type: String, default: null }
        }
    }
}, {
    versionKey: false,
    timestamps: true
});

settingSchema.set('toObject');
settingSchema.set('toJSON');

module.exports = mongoose.model('setting', settingSchema);