const io = require('socket.io-emitter')({ host: '127.0.0.1', port: 6379 });
const bidService = require('../modules/bids/services/bids');
const productService = require('../modules/products/services/product');
const userService = require('../modules/users/services/user');
const utils = require('../utils/globals');
const { sendBidAcceptedNotification, sendBidReceivedNotification, sendBidRejectedNotification } = require('../modules/notification/services/notificationServices');

module.exports = function (socket) {

    socket.on('sellerPlaceBids', async function (data, acknowledgement) {
        try {
            const alreadyPlacedBid = await bidService.findOne({
                bidder: data.sellerId,
                product: data.productId,
                status: 'sent',
                bidAmount: data.bidAmount
            });

            if (alreadyPlacedBid) {
                return acknowledgement({ error: __("BID_ALREADY_PLACED") });
            }

            const product = await productService.findOne({ _id: data.productId });

            if (!product) {
                return acknowledgement({ error: __("PRODUCT_DOES_NOT_EXIST") });
            }

            const bid = await bidService.createOne({
                product: data.productId,
                bidder: data.sellerId,
                receiver: product.buyer,
                bidAmount: data.bidAmount,
            });

            // Determine the new startingBid (minimum bidAmount)
            const minBidAmount = Math.min(data.bidAmount, product.startingBid || data.bidAmount);

            // Update the product's bids array, startingBid, and latestBid fields
            await productService.findAndUpdate(
                { _id: product._id },
                {
                    $push: { bids: bid._id },
                    startingBid: minBidAmount,
                    latestBid: data.bidAmount
                }
            );

            // Send notification to the buyer about the new bid
            const buyer = await userService.findOne({ _id: product.buyer });
            if (buyer && buyer.firebaseToken) {
                await sendBidReceivedNotification(buyer.firebaseToken, bid._id, product, data.bidAmount, product.buyer, data.seller._id);
            }

            // Emit a real-time update to the buyer's socket
            socket.to(product.buyer.toString()).emit('newBidReceived', {
                productId: data.productId,
                bidAmount: data.bidAmount,
                sellerId: data.seller._id,
                bidId: bid._id,
                // timestamp: new Date()
            });

            // Acknowledge the seller that the bid was placed successfully
            acknowledgement({ success: true, bidId: bid._id, message: "Bids Placed Succesfully" });
        }
        catch (error) {
            console.error("Error in placing Seller Bids Sockets =====>>>>>", error);
            acknowledgement({ error: "Getting Error in placing Your Bids" });
        }
    });

    socket.on('buyerAcceptBids', async function (data, acknowledgement) {
        try {
            const bid = await bidService.findOneWithPopulateThree({ _id: data._id }); // populate('product bidder receiver');

            if (!bid) {
                return acknowledgement({ error: __("BID_NOT_FOUND") });
            }

            if (bid.status !== 'sent') {
                return acknowledgement({ error: __(`YOUR_BID_ALREADY_PROCESSED_AND_STATUS_IS_${bid.status}`), data: bid });
            }

            const product = bid.product;
            const buyer = bid.receiver; // bid.receiver is the buyer
            const seller = bid.bidder;

            // Create a new order
            const order = await orderService.createOne({
                orderID: utils.generateRandomOrderID(18),
                product: product._id,
                buyer: buyer._id,
                seller: seller._id,
                amount: bid.bidAmount,
                quantity: product.quantity,
                currency: product.currency,
                currencySymbol: product.currencySymbol,
                buyerAddress: buyer.userAddress,
                confirmedAt: Date.now()
            });

            // Update bid status to 'accepted' and add orderID to the bid
            await bidService.findAndUpdate({ _id: bid._id }, { $set: { status: 'accepted', orderID: order._id } });

            // emit a real-time update to the both seller and buyer' using socket 
            socket.to(buyer._id.toString()).emit("orderCreated", order);
            socket.to(seller._id.toString()).emit("orderCreated", order);

            // Update product's buyer
            await productService.findAndUpdate({ _id: product._id }, { $set: { buyer: buyer._id } });

            // Send a notification to the seller
            const sellerUser = await userService.findOne({ _id: seller._id });
            if (sellerUser && sellerUser.firebaseToken) {
                await sendBidAcceptedNotification(sellerUser.firebaseToken, bid._id, seller._id, buyer._id);
            }

            // Emit a real-time update to the seller's socket
            socket.to(seller._id.toString()).emit('bidAccepted', {
                productId: product._id,
                bidAmount: bid.bidAmount,
                buyerId: buyer._id,
                bidId: bid._id,
                orderId: order.orderID
            });

            // Acknowledge the buyer that the bid was accepted successfully
            acknowledgement({ success: true, bidId: bid._id, orderId: order._id, message: "Your bid has been accepted" });

        } catch (error) {
            console.error("Error in accepting bids of buyer ======>>>>", error);
            acknowledgement({ error: "Error occurred while accepting the bid" });
        }
    });


    socket.on('buyerRejectBids', async function (data, acknowledgement) {
        try {
            const bid = await bidService.findOne({ _id: data._id });

            if (!bid) {
                return acknowledgement({ error: __("BID_NOT_FOUND") });
            }

            // Check if there is an order related to this bid and remove it if it exists
            const orderRelatedToBid = await orderService.findOne({ _id: bid.orderID });
            if (orderRelatedToBid) {
                await orderService.removeData({ _id: bid.orderID });
                // console.log("Order deleted successfully when rejected by buyer");
            }

            // Update the bid status to 'rejected'
            await bidService.findAndUpdate({ _id: bid._id }, { $set: { status: 'rejected' } });

            // Fetch the seller's details to send the notification
            const sellerUser = await userService.findOne({ _id: bid.bidder });
            if (sellerUser && sellerUser.firebaseToken) {
                // Send the notification to the seller
                await sendBidRejectedNotification(sellerUser.firebaseToken, bid._id, sellerUser._id, bid.receiver._id);
            }

            // Emit a real-time update to the seller's socket
            socket.to(bid.bidder.toString()).emit('bidRejected', {
                productId: bid.product.toString(),
                bidId: bid._id,
                buyerId: bid.receiver.toString(),
            });

            // Acknowledge the buyer that the bid was rejected successfully
            acknowledgement({ success: true, bidId: bid._id, message: "Bid has been rejected" });

        } catch (error) {
            console.error("Error in rejecting bids ======>>>>", error);
            acknowledgement({ error: "Error occurred while rejecting the bid" });
        }
    });


    socket.on('bidslist', async function (data, acknowledgement) {
        try {
            const pageSize = data.limit || 10;
            const sortByField = data.orderBy || "createdAt";
            const sortOrder = data.order || -1;
            const pageNo = data.pageNo || 1;

            let query = {};

            if (data.fieldName && data.fieldValue) {
                query[data.fieldName] = { $regex: data.fieldValue, $options: 'i' };
            }

            if (data.search) {
                data.search = data.search.trim();
                query['$or'] = [{ status: { $regex: data.search, $options: 'i' } }];
            }

            if (data.status) {
                query.status = data.status;
            }

            const count = await bidService.countData(query);
            const aggregateList = await bidService.aggregateList(query, sortByField, sortOrder, pageNo, pageSize);

            if (aggregateList.length === 0) {
                return acknowledgement({ message: __("BIDS_LIST_EMPTY"), data: [], count: 0 });
            }

            // Send the initial list of bids
            acknowledgement({ message: __("BIDS_LIST_SUCCESS"), data: aggregateList, count: count });

            // Listen for real-time updates
            socket.join(data.buyerId.toString());  // Join the buyer's room to listen for updates

        } catch (error) {
            console.log("Error in getting bids list ======>>>>", error);
            acknowledgement({ error: "Error in listing bids for specific products" });
        }
    });


}