const mongoose = require('mongoose');

const bidSchema =  mongoose.Schema(
    {
        productId : {type: mongoose.Schema.Types.ObjectId, ref: 'product', default:null },
        bidder : {type : mongoose.Schema.Types.ObjectId, ref: 'user', default : null},
        startBid : { type : Number},
        latestBid : {type : Number},
        userBid : {type : Number},
        status : {type : String , enum : ['Accept', 'Reject']}
        
    },
    {
        versionKey : false,
        timestamps : true,
    }
)

module.exports = mongoose.model('bids', bidSchema);