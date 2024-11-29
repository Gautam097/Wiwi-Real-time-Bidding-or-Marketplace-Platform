const mongoose = require("mongoose");

let userSchema = mongoose.Schema(
    {
        name: { type: String, default: null },
        email: { type: String, default: null },
        mobileNumber: { type: String, default: null },
        countryCode: { type: String, default: null },
        country: { type: String, default: null },
        password: { type: String, default: null },
        salt: { type: String, default: null },
        profileImage: { type: String, default: null },
        walletBalance: { type: Number, default: 0 },
        userLocation: { type: { type: String, enum: ['Point'], default: "Point" }, coordinates: { type: [Number], default: [0, 0] } }, // Array of numbers [longitude, latitude]
        addressName: { type: String, default: null },
        role: { type: String, enum: ['Buyer', 'Seller', 'Admin', 'SubAdmin'], default: null },
        authToken: { type: String, default: null },
        status: { type: String, enum: ['inactive', 'active', 'blocked', 'pending', 'deleted'], default: 'pending' },
        OTP: { type: String, default: null },
        OTPExp: { type: Date, default: null },
        socketId: { type: String, default: null },
        socketConnectedAt: { type: Date, default: null },
        socketStatus: { type: String, enum: ["yes", "no"], default: "no" },
        firebaseToken: { type: String, default: null },
        apnsToken: { type: String, default: null },
        userAddress: [{
            addressLine1: { type: String, default: null },
            addressLine2: { type: String, default: null },
            landmark: { type: String, default: null },
            userLocation: { type: { type: String, enum: ['Point'], default: "Point" }, coordinates: { type: [Number], default: [0, 0] } }, // Array of numbers [longitude, latitude]
            setDefaultAddress: { type: Boolean, enum: [true, false], default: false },
            addressType: { type: String, enum: ['Home', 'Work', 'Other'], default: 'Home' }
        }],

        // According to Project Requirement
        sellerSelectedCategories: [{ type: mongoose.Schema.Types.ObjectId, ref: 'category' }],
        unreadNotificationCount: { type: Number, default: 0 },
        loginDateTime: { type: Date, default: null },
        logoutDateTime: { type: Date, default: null },

        // subscriptioin related Details
        currentPlan: { type: mongoose.Schema.Types.ObjectId, ref: 'sellerSubscription', default: null },
        trialExpDate: { type: Date, default: null },
        isTrialTaken: { type: Boolean, enum: [true, false], default: false },
        freeTrailDays: { type: Number, default: 0 },
        bidBalance: { type: Number, default: 0 },
        isSubscribed: { type: Boolean, enum: [true, false], default: false },

        //Google Lens Token
        googleLensToken: { type: String, default: null },

        //Bank Account Details of User
        bankAccounts: [{
            accountHolderName: { type: String, default: null },
            accountNumber: { type: String, default: null },
            bankName: { type: String, default: null },
            ifscCode: { type: String, default: null },
            branchName: { type: String, default: null },
            setDefaultBank: { type: Boolean, default: false },
            accountType: { type: String, enum: ['Savings', 'Current', 'Salary', 'Fixed'], default: 'Savings' }
        }],

    },
    {
        versionKey: false,
        timestamps: true
    }
);

userSchema.index({ userLocation: '2dsphere' });

module.exports = mongoose.model("user", userSchema);