const mongoose = require("mongoose");

// Define the BankAccount schema
const bankAccountSchema = mongoose.Schema(
    {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: 'user', default: null },
        accountHolderName: { type: String, default: null },
        accountNumber: { type: String, default: null },
        bankName: { type: String, default: null },
        ifscCode: { type: String, default: null },
        branchName: { type: String, default: null },
        setDefaultBank: { type: Boolean, default: false },
        accountType: { type: String, enum: ['Savings', 'Current', 'Salary', 'Fixed'], default: 'Savings' },
    },
    {
        timestamps: true, 
    }
);

module.exports = mongoose.model('bankAccount', bankAccountSchema);
