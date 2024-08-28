const mongoose = require("mongoose");

let userSchema = mongoose.Schema(
    {
        name: { type: String, default: null },
        email: { type: String, default: null },
        mobileNumber: { type: String, default: null },
        countryCode: { type: String, default: null },
        password: { type: String, default: null },
        salt: { type: String, default: null },
        profileImage: { type: String, default: null },
        walletBalance: { type: Number, default: 0 },
        userAddress: [{
            addressLine1: { type: String, default: null },
            addressLine2: { type: String, default: null },
            landmark: { type: String, default: null },
            city: { type: String, default: null },
            state: { type: String, default: null },
            pincode: { type: String, default: null },
            phoneNumber: { type: String, default: null },
            setDefaultAddress: { type: Boolean, default: false },
            addressType: { type: String, enum: ['Home', 'Work', 'Other'], default: 'Home' },
            country: { type: String, default: "US" },
        }],
        role: { type: String, enum: ['Buyer', 'Seller', 'Admin'], default: null },
        authToken: { type: String, default: null },
        bankAccounts: [{
            accountHolderName: { type: String, default: null },
            accountNumber: { type: String, default: null },
            bankName: { type: String, default: null },
            ifscCode: { type: String, default: null },
            branchName: { type: String, default: null },
            setDefaultBank: { type: Boolean, default: false },
            accountType: { type: String, enum: ['Savings', 'Current', 'Salary', 'Fixed'], default: 'Savings' }
        }],
        userLocation: { type: { type: String, enum: ['Point'], default: "Point" }, coordinates: { type: [Number], default: [0, 0] } },
        status: { type: String, enum: ['inactive', 'active', 'blocked', 'deleted'], default: 'active' },
        OTP: { type: String, default: null },
        OTPExp: { type: Date, default: null },
        socketId: { type: String, default: null },
        socketConnectedAt: { type: Date, default: null },
        socketStatus: { type: String, enum: ["yes", "no"], default: "no" },
        firebaseToken: { type: String, default: null },
        apnsToken: { type: String, default: null },
        unreadNotificationCount: { type: Number, default: 0 },
        sellerSelectedCategories: [{ type: mongoose.Schema.Types.ObjectId, ref: 'category' }],
        loginDateTime: { type: Date, default: null },
        logoutDateTime: { type: Date, default: null }
    },
    {
        versionKey: false,
        timestamps: true
    }
);

module.exports = mongoose.model("user", userSchema);