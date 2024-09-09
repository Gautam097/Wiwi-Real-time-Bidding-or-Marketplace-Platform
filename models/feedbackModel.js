const mongoose = require('mongoose');

const feedbackSchema = mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'user'
    }, // Reference to the user providing feedback
    rating: {
        type: Number,
        min: 1,
        max: 5
    }, // Rating out of 5
    comments: {
        type: String,
        maxlength: 500
    }, // Feedback comments (max 500 characters)
    reviewed: {
        type: Boolean,
        default: false
    }, // Whether the feedback has been reviewed
    addressed: {
        type: Boolean,
        default: false
    }, // Whether the feedback has been addressed
    status: {
        type: String, enum: ['active', 'deleted'], default: 'active'
    },
    likedFeature: { type: String, enum: ['add_product', 'chat_process', 'user_segmentation', 'Receiving_product', 'payment', 'Bids_system'] },
},
    {
        versionKey: false,
        timestamps: true
    });

module.exports = mongoose.model('feedback', feedbackSchema);