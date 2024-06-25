const mongoose = require("mongoose");

let userSchema = mongoose.Schema(
    {
        name: { type: String, default: null },
        email: { type: String, default: null },
        password: { type: String, default: null },
        salt: { type: String, default: null },
        mobileNumber: { type: String, default: null },
        countryCode: { type: String, default: null },
        authToken: { type: String, default: null },
        profileImage: { type: String, default: null },
        userAddress: [{
            pincode: { type: Number },
            state: { type: String },
            city: { type: String },
            HouseNoAndName: { type: String },
            RoadAreaColony: { type: String },
            addressType: { type: String, enum: ['Home', 'Work', 'Other'], default: 'Home' },
            LandMark: { type: String },
            alternatePhone: { type: String },
        }
        ],
        role: { type: String, enum: ['Buyer', 'Seller'], default: "Buyer" },
        country: { type: String, default: null },
        userLocation: { type: { type: String, enum: ['Point'], default: "Point" }, coordinates: { type: [Number], default: [0, 0] } },
        status: { type: String, enum: ['inactive', 'active', 'blocked', 'deleted'], default: 'active' },
        OTP: { type: String, default: null },
        OTPExp: { type: Date, default: null },
        socketId: { type: String, default: null },
        socketConnectedAt: { type: Date, default: null },
        socketStatus: { type: String, enum: ["yes", "no"], default: "no" },
        firebaseToken: { type: String, default: null },
        apnsToken: { type: String, default: null },
        unreadNotificationCount: { type: Number, default: 0 }
    },
    {
        versionKey: false,
        timestamps: true
    }
);

module.exports = mongoose.model("user", userSchema);