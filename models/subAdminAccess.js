const mongoose = require('mongoose');

const subAdminAccessSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'user',
        required: true
    },
    moduleName: {
        type: String,
        required: true
    },
    permissions: {
        read: {
            type: Boolean,
            default: false
        },
        write: {
            type: Boolean,
            default: false
        },
        delete: {
            type: Boolean,
            default: false
        },
        update: {
            type: Boolean,
            default: false
        }
    },
},
    {
        timestamps: true,
        versionKey: false
    }
)

module.exports = mongoose.model('subAdminAccess', subAdminAccessSchema);

// or we can also create model like this 

// const mongoose = require("mongoose");

// let subAdminAccessSchema = mongoose.Schema(
//     {
//         subAdmin: { type: mongoose.Schema.Types.ObjectId, ref: 'user', required: true },
//         modules: [{ type: String, enum: ['userModule', 'orderModule', 'contentPage', 'SubscriptionModule'], required: true }],
//     },
//     {
//         versionKey: false,
//         timestamps: true
//     }
// );

// module.exports = mongoose.model("subAdminAccess", subAdminAccessSchema);
