const mongoose = require('mongoose');

const ratingSchema = mongoose.Schema(
    {
        ratedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'user' },
        ratedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'user' },
        productId: { type: mongoose.Schema.Types.ObjectId, ref: 'product' },
        rating: {
            type: Number,
            default: 0,
            min: 1,
            max: 5,  // Assuming the rating scale is from 1 to 5
        },
        comments: { type: String, trim: true }, // Ensure no extra spaces in comments
    },
    {
        timestamps: true,
        versionKey: false,
    });

// Add an index for quick searching by ratedBy and ratedTo
ratingSchema.index({ ratedBy: 1, ratedTo: 1 });

module.exports = mongoose.model('rating', ratingSchema);
