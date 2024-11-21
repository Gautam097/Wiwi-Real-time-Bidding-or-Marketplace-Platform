const { userSocket } = require('./userSocket.js');
const { Server } = require('socket.io');
const chatMessageServices = require('../modules/chat/services/chatMessage');
const ChatService = require('../modules/chat/services/chat');
const productService = require('../modules/products/services/product.js');
const bidService = require('../modules/bids/services/bids.js');
const orderService = require('../modules/order/services/order.js');
const userService = require('../modules/users/services/user.js');
const transactionService = require('../modules/transaction/services/transaction.js');
const walletService = require('../modules/transaction/services/wallet.js');
const { sendChatNotification } = require('../modules/notification/services/notificationServices');
const utils = require('../utils/globals.js');

module.exports.setupSocket = async (server, app) => {
    var io = new Server(server, { cors: { origin: '*', } });
    app.set('socketio', io);

    io.on('connection', function (socket) {
        socket.setMaxListeners(1000000);
        console.log("Gautam socket connected Successfully", socket.id);
        userSocket(socket);

        socket.on("sendMessagePrevious", async (data, acknowledgement) => {

            // if (!data.sellerId || !data.buyerId || !data.message || !data.productId || !data.sentBy ) {
            //     return acknowledgement({ message: __("PLEASE_FILL_ALL_REQUIRED_FIELD") });
            // }

            let chatExists = null;
            if (data.chatId) {
                chatExists = await chatMessageServices.findOne({ _id: data.chatId });
            }
            else {
                chatExists = await ChatService.findOne({
                    buyerId: data.buyerId,
                    sellerId: data.sellerId,
                    productId: data.productId,
                    status: "active"
                });
            }
            let messageResponse = null;
            if (chatExists) {
                let key = null;
                if (data.sentBy === "buyer") {
                    key = "sellerUnreadCount";
                }
                else if (data.sentBy === "seller") {
                    key = "buyerUnreadCount";
                }
                let messageData = {
                    message: data.message,
                    buyerId: data.buyerId,
                    sellerId: data.sellerId,
                    type: 'text',
                    chatId: chatExists?._id,
                    sentBy: data.sentBy,
                    createdAt: new Date()
                }
                let message = await chatMessageServices.createOne(messageData);

                messageResponse = await chatMessageServices.findOne({ _id: message._id });

                await ChatService.updateById({
                    _id: chatExists._id
                }, {
                    $set: {
                        lastMessage: data.message,
                    },
                    $inc: {
                        [key]: 1
                    }
                });
                acknowledgement && acknowledgement(messageResponse);
            }
            else {
                data.buyerId = data.buyerId,
                    data.sellerId = data.sellerId,
                    data.status = "active";
                data.lastMessage = data.message;
                data.productId = data.productId;

                if (data.sentBy === "seller") {
                    data.buyerUnreadCount = 1;
                    data.sellerUnreadCount = 0;
                }
                else if (data.sentBy === "buyer") {
                    data.sellerUnreadCount = 1;
                    data.buyerUnreadCount = 0;
                }

                chatExists = await ChatService.createOne(data);

                let messageData = {
                    message: data.message,
                    sellerId: data.sellerId,
                    buyerId: data.buyerId,
                    chatId: chatExists._id,
                    type: 'text',
                    sentBy: data.sentBy,
                    createdAt: new Date()
                }

                let message = await chatMessageServices.createOne(messageData);
                messageResponse = await chatMessageServices.findOne({ _id: message._id });
                acknowledgement && acknowledgement(messageResponse);

            }

            console.log("our message Response are =====>>>", messageResponse);

            if (messageResponse.sellerId && messageResponse.sentBy === "buyer" &&
                messageResponse.sellerId?.socketStatus === "yes" && messageResponse.sellerId?.socketId) {
                io.sockets.to(messageResponse.sellerId.socketId).emit("newMessage", messageResponse);
                console.log("newMessage socket emit to buyer ====> ");
            }
            else if (messageResponse.buyerId && messageResponse.sentBy === "seller" &&
                messageResponse.buyerId?.socketStatus === "yes" && messageResponse.buyerId?.socketId) {
                io.sockets.to(messageResponse.buyerId.socketId).emit("newMessage", messageResponse);
                console.log("newMessage socket emit to seller ====> ");
            }

            //push notification for chat pending

        });

        socket.on("sendMessage", async (data, acknowledgement) => {
            try {
                // Validate required fields
                // if (!data.sellerId || !data.buyerId || !data.message || !data.productId || !data.sentBy) {
                //     return acknowledgement({ message: "Please fill all required fields." });
                // }

                // Check if chat already exists
                let chatExists = null;
                if (data.chatId) {
                    chatExists = await ChatService.findOne({ _id: data.chatId });
                } else {
                    chatExists = await ChatService.findOne({
                        buyerId: data.buyerId,
                        sellerId: data.sellerId,
                        productId: data.productId,
                        status: "active"
                    });
                }

                let messageResponse = null;
                let messageData = {
                    message: data.message,
                    buyerId: data.buyerId,
                    sellerId: data.sellerId,
                    type: 'text',
                    sentBy: data.sentBy,
                    createdAt: new Date(),
                };

                if (chatExists) {
                    // Increment unread count for the opposite party
                    const key = data.sentBy === "buyer" ? "sellerUnreadCount" : "buyerUnreadCount";

                    // Save message with existing chatId
                    messageData.chatId = chatExists._id;
                    const message = await chatMessageServices.createOne(messageData);
                    messageResponse = await chatMessageServices.findOne({ _id: message._id });

                    // Update chat's last message and unread count
                    await ChatService.updateById({
                        _id: chatExists._id
                    }, {
                        $set: { lastMessage: data.message },
                        $inc: { [key]: 1 }
                    });

                    acknowledgement && acknowledgement(messageResponse);
                } else {
                    // Creating a new chat if one doesn't exist
                    const chatData = {
                        buyerId: data.buyerId,
                        sellerId: data.sellerId,
                        productId: data.productId, // Ensure productId is included
                        status: "active",
                        lastMessage: data.message,
                        buyerUnreadCount: data.sentBy === "seller" ? 1 : 0,
                        sellerUnreadCount: data.sentBy === "buyer" ? 1 : 0,
                    };

                    chatExists = await ChatService.createOne(chatData);

                    // Save the first message in the newly created chat
                    messageData.chatId = chatExists._id;
                    const message = await chatMessageServices.createOne(messageData);
                    messageResponse = await chatMessageServices.findOne({ _id: message._id });

                    acknowledgement && acknowledgement(messageResponse);
                }

                // console.log("Message response: ", messageResponse);

                // Emit real-time message to the receiver
                if (messageResponse.sellerId && messageResponse.sentBy === "buyer" &&
                    messageResponse.sellerId?.socketStatus === "yes" && messageResponse.sellerId?.socketId) {
                    io.sockets.to(messageResponse.sellerId.socketId).emit("newMessage", messageResponse);
                    // console.log("newMessage socket emitted to seller.");
                } else if (messageResponse.buyerId && messageResponse.sentBy === "seller" &&
                    messageResponse.buyerId?.socketStatus === "yes" && messageResponse.buyerId?.socketId) {
                    io.sockets.to(messageResponse.buyerId.socketId).emit("newMessage", messageResponse);
                    // console.log("newMessage socket emitted to buyer.");
                }

                // Optional: Handle push notifications for chat (if implemented)

            } catch (error) {
                console.error("Error in sendMessage socket: ", error);
                acknowledgement && acknowledgement({ error: "Failed to send message." });
            }
        });


        socket.on("messagesList", async function (data, acknowledgement) {
            try {
                if (!data.buyerId || !data.sellerId || !data.productId) {
                    return acknowledgement && acknowledgement({ message: "Please fill all required fields." });
                }

                // Find the chat between buyer and seller for the given product
                const chat = await ChatService.findOne({
                    buyerId: data.buyerId,
                    sellerId: data.sellerId,
                    productId: data.productId
                });

                // If no chat found, return an empty messages array
                if (!chat) {
                    return acknowledgement && acknowledgement({ messages: [] });
                }

                // Retrieve all messages for this chat
                const messages = await chatMessageServices.find({ chatId: chat._id });

                // Mark unread messages as read for the opposite party (not the sender)
                const senderRole = data.sender; // 'buyer' or 'seller'
                await chatMessageServices.updateMany({
                    chatId: chat._id,
                    read: false,
                    sentBy: { $ne: senderRole }  // Messages not sent by the current user
                }, { $set: { read: true } });

                // Update unread counts in the chat for the buyer or seller
                if (senderRole === 'buyer') {
                    await ChatService.updateById({ _id: chat._id }, { $set: { buyerUnreadCount: 0 } });
                } else if (senderRole === 'seller') {
                    await ChatService.updateById({ _id: chat._id }, { $set: { sellerUnreadCount: 0 } });
                }

                // Return the list of messages
                acknowledgement && acknowledgement(messages);

            } catch (error) {
                console.error("Error in messagesList:", error);
                acknowledgement({ error: "Failed to fetch messages." });
            }
        });

        socket.on('sellerPlaceBids', async function (data, acknowledgement) {
            try {

                if (!data.sellerId || !data.productId || !data.bidAmount) {
                    return acknowledgement && acknowledgement({ message: __("PLEASE_FILL_ALL_REQUIRED_FIELD") });
                }

                // Check if the product exists
                const product = await productService.findOneWithDetails({ _id: data.productId });

                // console.log("product Detail in seller Place Bids ======>>>>", product);

                if (!product && !product?.productAvailable) {
                    return acknowledgement && acknowledgement({ message: __("PRODUCT_NO_MORE_AVAILABLE_FOR_BIDS") });
                }

                // Check if the seller exists
                const seller = await userService.findOne({ _id: data.sellerId });
                if (!seller) {
                    return acknowledgement && acknowledgement({ message: __("SELLER_NOT_FOUND !!") });
                }

                const bidAvail = seller?.bidBalance || 0; // Default to 0 if undefined

                console.log("bids Available in seller account =====>>>", bidAvail);

                // Check if seller has bids available
                if (bidAvail <= 0) {
                    return acknowledgement && acknowledgement({ message: __("NO_MORE_BIDS_AVAILABLE") });
                }

                // Check if the bid has already been placed for this product by this seller
                const alreadyPlacedBids = await bidService.findOne({
                    bidder: data.sellerId,
                    product: data.productId,
                    status: 'sent',
                    // bidAmount: data.bidAmount
                });

                if (alreadyPlacedBids) {
                    // return acknowledgement({ message: __("BID_ALREADY_PLACED") });
                    let updatedBid = await bidService.updateById({ _id: alreadyPlacedBids._id }, { $set: data });

                    console.log("our updated bid are ====>>>", updatedBid);

                    if (updatedBid && updatedBid?.receiver?.socketStatus === "yes" && updatedBid?.receiver?.socketId) {
                        io.sockets.to(updatedBid.receiver.socketId).emit("updatedBidIncoming", updatedBid);
                        console.log("updatedBidIncoming socket emitted to Buyer");
                    }
                    else {
                        console.log("Something went wrong");
                    }

                    return acknowledgement && acknowledgement({ success: true, bidsData: updatedBid, message: "Bids Updated Succesfully" });

                }

                // Place a new bid
                let bid = await bidService.findOne({
                    product: data.productId,
                    bidder: data.sellerId,
                    receiver: product.buyer,
                });
                if (bid) {
                    bid.bidAmount = data.bidAmount;
                    await bid.save();
                }
                else {
                    bid = await bidService.createOne({
                        product: data.productId,
                        bidder: data.sellerId,
                        receiver: product.buyer,
                        bidAmount: data.bidAmount
                    });

                    // Decrease seller's available bids count
                    const remainBids = bidAvail - 1;
                    await userService.findAndUpdate(
                        { _id: data.sellerId },
                        { $set: { bidBalance: remainBids } }
                    );
                    console.log("Bids updated for seller:", remainBids);
                }

                // Determine the new starting bid (minimum of existing startingBid and new bid)
                const minBidAmount = Math.min(data.bidAmount, product.startingBid || data.bidAmount);

                // Update product with new bid, startingBid, and latestBid
                await productService.findAndUpdate(
                    { _id: product._id },
                    {
                        $push: { bids: bid._id },
                        startingBid: minBidAmount,
                        latestBid: data.bidAmount
                    }
                );

                const bidData = await bidService.findOne({ _id: bid._id });

                console.log("bid data in sellerPlaceBids =========>>>>", bidData);

                if (bidData.receiver && bidData?.receiver?.socketStatus === "yes" && bidData?.receiver?.socketId) {
                    io.sockets.to(bidData.receiver.socketId).emit("newBidIncoming", bidData);
                    console.log("newBidIncoming socket emitted to Buyer");
                }


                // Send notification to buyer about the new bid
                // const buyer = await userService.findOne({ _id: product.buyer });
                // if (buyer && buyer.firebaseToken) {
                //     await sendBidReceivedNotification(buyer.firebaseToken, bid._id, product, data.bidAmount, product.buyer, req.seller._id);
                // }

                // Acknowledge the seller that the bid was placed successfully
                return acknowledgement && acknowledgement({ success: true, bidsData: bid, message: "Bids Placed Succesfully" });
            }
            catch (error) {
                console.error("Error in placing Seller Bids Sockets =====>>>>>", error);
                return acknowledgement && acknowledgement({ error: "Getting Error in placing Your Bids" });
            }
        });

        socket.on('sellerCancelBid', async function (data, acknowledgement) { // in backend (socket.on) will be the listener || in frontend side (socket.on) will be the emitter or emit
            try {
                const bid = await bidService.findOne({ _id: data.bidId });
                if (!bid) {
                    return acknowledgement && acknowledgement({ error: __("BID_NOT_FOUND") });
                }

                const orderRelatedToBid = await orderService.findOne({ _id: bid.orderID });
                if (orderRelatedToBid) {
                    await orderService.removeData({ _id: bid.orderID });
                }

                // Update the bid status to 'cancelled'
                const bidCancelled = await bidService.findAndUpdate({
                    _id: bid._id
                }, {
                    $set: {
                        status: 'cancelled'
                    }
                });

                // Emit a real-time update to the seller's socket
                if (bidCancelled && bid.receiver && bid.receiver.socketId && bid.receiver.socketStatus === "yes") {
                    io.sockets.to(bid.receiver.socketId).emit("bidCancelled", bidCancelled); // in frontend side (.emit) will the listener && in backend side (.emit) will be emitter or emit
                }

                // Acknowledge the buyer that the bid was rejected successfully
                return acknowledgement && acknowledgement({ success: true, bidData: bid, message: __("YOUR_BID_HAS_BEEN_CANCELLED") });

            } catch (error) {
                console.error("Error in rejecting bids ======>>>>", error);
                return acknowledgement && acknowledgement({ error: "Error occurred while cancelling the bid" });
            }
        });

        // socket.on('buyerAcceptBids', async function (data, acknowledgement) {
        //     try {
        //         // const { bidId, userAddress } = data;

        //         const bid = await bidService.findOne({ _id: data.bidId }); // populate('product bidder receiver');

        //         if (!bid) {
        //             return acknowledgement && acknowledgement({ error: __("BID_NOT_FOUND") });
        //         }

        //         if (bid.status !== 'sent') {
        //             return acknowledgement && acknowledgement({ error: __(`YOUR_BID_ALREADY_PROCESSED_AND_STATUS_IS_${bid.status}`), data: bid });
        //         }

        //         const product = bid.product;
        //         const buyer = bid.receiver; // bid.receiver is the buyer
        //         const seller = bid.bidder;

        //         // console.log("in buyer Accepts bids ::: buyer data are  ====>>>>>", buyer);
        //         // console.log("in buyer Accept bids seller data are ======>>>>", seller);
        //         // console.log("in buyer Accepts bids I have to check in product for bid details =====>>>", product);

        //         // Fetch the selected buyer address
        //         // const buyerData = await userService.findOne(
        //         //     { _id: buyer._id, "userAddress._id": userAddress },
        //         //     { "userAddress.$": 1 } // Fetch only the matched address in the userAddress array
        //         // );

        //         // const buyerAddress = buyerData?.userAddress?.[0];
        //         // if (!buyerAddress) {
        //         //     return acknowledgement({ error: __("ADDRESS_NOT_FOUND") });
        //         // }

        //         // Create a new order
        //         const order = await orderService.createOne({
        //             orderID: utils.generateRandomOrderID(18),
        //             product: product?._id,
        //             buyer: buyer?._id,
        //             seller: seller?._id,
        //             amount: bid?.bidAmount,
        //             quantity: product?.quantity,
        //             currency: product?.currency,
        //             currencySymbol: product?.currencySymbol,
        //             // buyerAddress: buyerAddress || data.userAddress, // Save the selected address or provided objects
        //             confirmedAt: new Date(),
        //         });

        //         // console.log("order created in buyer Accepts bids ====>>>>>", order);

        //         // Update bid status to 'accepted' and add orderID to the bid
        //         const bidStatusUpdated = await bidService.findAndUpdate({ _id: bid._id }, { $set: { status: 'accepted', order: order._id } });

        //         if (bidStatusUpdated && bidStatusUpdated.product) {
        //             // Ensure all bids for the product are populated
        //             const allBids = bidStatusUpdated.product.bids.map(bid => ({
        //                 _id: bid._id,
        //                 product: bid.product,
        //                 bidder: bid.bidder,
        //                 receiver: bid.receiver,
        //                 order: bid.order,
        //                 bidAmount: bid.bidAmount,
        //                 currency: bid.currency,
        //                 currencySymbol: bid.currencySymbol,
        //                 status: bid.status,
        //                 createdAt: bid.createdAt,
        //                 updatedAt: bid.updatedAt,
        //             }));

        //             console.log("All bids for the specific product after update =======", allBids);

        //             const notAcceptedBids = allBids.product.bids.filter(bid => bid.status === 'sent');

        //             // Emit a message to each bidder whose bid was not accepted
        //             notAcceptedBids.forEach(bid => {
        //                 if (bid.bidder && bid.bidder.socketId && bid.bidder.socketStatus === "yes") {
        //                     io.sockets.to(bid.bidder.socketId).emit("bidNotAccepted", "Your bid was not accepted.");
        //                     console.log(`Message sent to bidder: ${bid.bidder.name} (${bid.bidder.socketId})`);
        //                 } else {
        //                     console.warn(`Bidder for bid ID ${bid._id} does not have a valid socketId.`);
        //                 }
        //             });

        //         }

        //         // console.log("want to check all bids in spefic prduct after updated =======", bidStatusUpdated);

        //         // emit a real-time update to the both seller and buyer' using socket regarding order Creation
        //         if (order && buyer.socketId && buyer.socketStatus === "yes") {
        //             io.sockets.to(buyer.socketId).emit("orderCreated", order);
        //             // io.sockets.to(buyer.socketId).emit("order", {data:order,type:"orderCreated"}); // should implement after demo
        //             // console.log("order created and emitted to the buyer =====>>>");
        //         }

        //         if (order && seller.socketId && seller.socketStatus === "yes") {
        //             io.sockets.to(seller.socketId).emit("orderCreated", order);
        //             // console.log("order Created emitted to the seller ======>>>>");
        //         }

        //         // Update product's buyer
        //         const productClose = await productService.findAndUpdate({ _id: product._id }, { $set: { buyer: buyer._id, productAvailable: false } });

        //         // Send a notification to the seller
        //         // const sellerUser = await userService.findOne({ _id: seller._id });
        //         // if (sellerUser && sellerUser.firebaseToken) {
        //         //     await sendBidAcceptedNotification(sellerUser.firebaseToken, bid._id, seller._id, buyer._id);
        //         // }

        //         // Emit a real-time update to the seller's socket
        //         if (productClose && seller.socketId && seller.socketStatus === "yes") {
        //             io.sockets.to(seller.socketId).emit('bidAccepted', {
        //                 productId: product._id,
        //                 bidAmount: bid.bidAmount,
        //                 buyerId: buyer._id,
        //                 bidId: bid._id,
        //                 orderId: order.orderID
        //             });

        //         }
        //         // Acknowledge the buyer that the bid was accepted successfully
        //         return acknowledgement && acknowledgement({ success: true, bidId: bid._id, orderCreated: order, message: "Your bid has been accepted" });

        //     } catch (error) {
        //         console.error("Error in accepting bids of buyer ======>>>>", error);
        //         return acknowledgement && acknowledgement({ error: "Error occurred while accepting the bid" });
        //     }
        // });

        socket.on('buyerAcceptBids', async function (data, acknowledgement) {
            try {
                const { bidId } = data;

                // Fetch bid and populate related data
                const bid = await bidService.findOne({ _id: bidId }); // populate('product bidder receiver');
                if (!bid) {
                    return acknowledgement && acknowledgement({ error: __("BID_NOT_FOUND") });
                }

                if (bid.status !== 'sent') {
                    return acknowledgement && acknowledgement({
                        error: __(`YOUR_BID_ALREADY_PROCESSED_AND_STATUS_IS_${bid.status}`),
                        data: bid,
                    });
                }

                const product = bid.product;
                const buyer = bid.receiver; // Buyer
                const seller = bid.bidder; // Seller

                // Create an order
                const order = await orderService.createOne({
                    orderID: utils.generateRandomOrderID(18),
                    product: product._id,
                    buyer: buyer._id,
                    seller: seller._id,
                    amount: bid.bidAmount,
                    quantity: product.quantity,
                    currency: product.currency,
                    currencySymbol: product.currencySymbol,
                    confirmedAt: new Date(),
                });

                ///what ever action is performed by client we use api 
                // Update bid status to 'accepted' // when order payment is successfully by buyer then we have to update bid status
                //1. in fact I am change accepted to any thing there like in payment mode 
                //2. Now the second method is make new socket for updating product and  and bids and send not accepted event to all bidder in the products
                const bidStatusUpdated = await bidService.findAndUpdate(
                    { _id: bid._id },
                    { $set: { status: 'accepted', order: order._id } }
                );

                // Notify bidders whose bids were not accepted
                if (bidStatusUpdated && bidStatusUpdated.product) {
                    const allBids = bidStatusUpdated.product.bids; // Assuming this is an array of bids
                    const notAcceptedBids = allBids.filter(bid => bid.status === 'sent');

                    // Update the status of 'sent' bids to 'not_accepted'
                    await Promise.all(
                        notAcceptedBids.map(async bid => {
                            await bidService.findAndUpdate({ _id: bid._id }, { $set: { status: 'not_accepted' } });

                            // Emit a message to the bidder about the status change
                            if (bid.bidder?.socketId && bid.bidder.socketStatus === "yes") {
                                io.sockets.to(bid.bidder.socketId).emit("bidNotAccepted", "Your bid was not accepted.");
                                console.log(`Message sent to bidder: ${bid.bidder.name} (${bid.bidder.socketId})`);
                            } else {
                                console.warn(`Bidder for bid ID ${bid._id} does not have a valid socketId.`);
                            }
                        })
                    );
                }

                // Notify buyer and seller about order creation
                if (order && buyer?.socketId && buyer.socketStatus === "yes") {
                    io.sockets.to(buyer.socketId).emit("orderCreated", order);
                }

                if (order && seller?.socketId && seller.socketStatus === "yes") {
                    io.sockets.to(seller.socketId).emit("orderCreated", order);
                }

                // Update product availability and notify the seller
                const productClose = await productService.findAndUpdate(
                    { _id: product._id },
                    { $set: { buyer: buyer._id, productAvailable: false } }
                );

                if (productClose && seller?.socketId && seller.socketStatus === "yes") {
                    io.sockets.to(seller.socketId).emit('bidAccepted', {
                        productId: product._id,
                        bidAmount: bid.bidAmount,
                        buyerId: buyer._id,
                        bidId: bid._id,
                        orderId: order.orderID,
                    });
                }

                // Acknowledge success
                return acknowledgement && acknowledgement({
                    success: true,
                    bidId: bid._id,
                    orderCreated: order,
                    message: "Your bid has been accepted",
                });

            } catch (error) {
                console.error("Error in accepting bids of buyer:", error);
                return acknowledgement && acknowledgement({
                    error: "Error occurred while accepting the bid",
                });
            }
        });

        socket.on('buyerRejectBids', async function (data, acknowledgement) {
            try {
                const bid = await bidService.findOne({ _id: data.bidId });

                if (!bid) {
                    return acknowledgement && acknowledgement({ error: __("BID_NOT_FOUND") });
                }

                // Check if there is an order related to this bid and remove it if it exists
                const orderRelatedToBid = await orderService.findOne({ _id: bid.orderID });
                if (orderRelatedToBid) {
                    await orderService.removeData({ _id: bid.orderID });
                    // console.log("Order deleted successfully when rejected by buyer");
                }

                // Update the bid status to 'rejected'
                const bidRejected = await bidService.findAndUpdate({ _id: bid._id }, { $set: { status: 'rejected' } });

                // Fetch the seller's details to send the notification
                // const sellerUser = await userService.findOne({ _id: bid.bidder });

                // if (sellerUser && sellerUser.firebaseToken) {
                //     // Send the notification to the seller
                //     await sendBidRejectedNotification(sellerUser.firebaseToken, bid._id, sellerUser._id, bid.receiver._id);
                // }

                // Emit a real-time update to the seller's socket
                if (bidRejected && bid.bidder.socketId && bid.bidder.socketStatus === "yes") {
                    io.sockets.to(bid.bidder.socketId).emit("bidRejected", bid);
                }

                // Acknowledge the buyer that the bid was rejected successfully
                return acknowledgement && acknowledgement({ success: true, bidData: bid, message: __("YOUR_BID_HAS_BEEN_REJECTED") });

            } catch (error) {
                console.error("Error in rejecting bids ======>>>>", error);
                return acknowledgement && acknowledgement({ error: "Error occurred while rejecting the bid" });
            }
        });

        socket.on('bidslist', async function (data, acknowledgement) {
            try {
                const pageSize = data.limit || 10;
                const sortByField = data.orderBy || "createdAt";
                const sortOrder = data.order || -1;
                const pageNo = data.pageNo || 1;

                if (!data.limit || !data.orderBy || !data.order || !data.pageNo || !data.product) {
                    return acknowledgement && acknowledgement({ error: "please fill required field" });
                }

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

                if (data.product) {
                    query.product = data.product;
                }

                const count = await bidService.countData(query);
                const aggregateList = await bidService.aggregateList(query, sortByField, sortOrder, pageNo, pageSize);

                if (aggregateList.length === 0) {
                    return acknowledgement && acknowledgement({ message: __("BIDS_LIST_EMPTY"), data: [], count: 0 });
                }

                // Send the initial list of bids
                return acknowledgement && acknowledgement({ message: __("BIDS_LIST_SUCCESS"), data: aggregateList, count: count });

            } catch (error) {
                console.log("Error in getting bids list ======>>>>", error);
                return acknowledgement && acknowledgement({ error: "Error in listing bids for specific products" });
            }
        });

        socket.on('updateOrderStatusBySeller', async function (data, acknowledgement) {
            try {

                const orderExist = await orderService.findOneWithDetails({ _id: data.orderId });

                console.log("our existed order is ", orderExist);

                if (!orderExist) {
                    return acknowledgement && acknowledgement({ error: __("ORDER_NOT_FOUND") });
                }

                const updateFields = { ...data };  // Copy all fields from request body

                if (data.status) {
                    if (data.status === "confirmed") {
                        updateFields.confirmedAt = new Date();
                    } else if (data.status === "packed") {
                        updateFields.packedAt = new Date();
                    } else if (data.status === "shipped") {
                        updateFields.shippedAt = new Date();
                    } else if (data.status === "cancelled") {
                        updateFields.cancelledAt = new Date();
                    } else if (data.status === "onTheWay") {
                        updateFields.onTheWayAt = new Date();
                    }
                }

                const updatedOrder = await orderService.findAndUpdate({ _id: orderExist._id }, { $set: updateFields });

                if (updatedOrder && orderExist.buyer.socketId && orderExist.buyer.socketStatus === 'yes') {
                    io.sockets.to(orderExist.buyer.socketId).emit("orderStatusBySeller", updatedOrder);
                }

                // Acknowledge the buyer that the order status was updated successfully
                return acknowledgement && acknowledgement({ success: true, orderData: updatedOrder, message: __("ORDER_STATUS_UPDATED_SUCCESSFULLY") });

            } catch (error) {
                console.log("error in update order status by seller ========>>>>>", error);
                return acknowledgement && acknowledgement({ error: error });
            }
        });

        // socket.on('updateOrderStatusByBuyer', async function (data, acknowledgement) {
        //     try {
        //         const orderExist = await orderService.findOneWithDetails({ _id: data.orderId });

        //         if (!orderExist) {
        //             return acknowledgement && acknowledgement({ error: __("ORDER_NOT_FOUND") });
        //         }

        //         // Fetch the related transaction
        //         const transactionData = await transactionService.findOne({ orderId: orderExist._id });

        //         // Prepare the update fields for the order
        //         const updateFields = {};
        //         // if (data.status) updateFields.status = data.status;

        //         if (data.status === "delivered") {
        //             // Set deliveredAt field if the status is "delivered"
        //             updateFields.deliveredAt = new Date();

        //             // Fetch the seller's current wallet balance
        //             const sellerBalance = await userService.findOne({ _id: orderExist.seller });

        //             // Ensure floating-point precision
        //             const sellerEarning = parseFloat((sellerBalance.walletBalance + orderExist.amount).toFixed(2));

        //             // Update seller's wallet balance
        //             await userService.findAndUpdate(
        //                 { _id: orderExist.seller },
        //                 { $set: { walletBalance: sellerEarning } }
        //             );

        //             // Create wallet data entry for seller's earnings
        //             await walletService.createOne({
        //                 userId: orderExist.seller,
        //                 order: orderExist._id,
        //                 transactionId: transactionData?.transactionId,
        //                 amount: orderExist.amount,
        //                 currency: orderExist.currency,
        //                 currencySymbol: orderExist.currencySymbol,
        //                 type: 'EARNING',
        //                 prevBalance: sellerBalance.walletBalance,
        //                 newBalance: sellerEarning,
        //                 status: 'COMPLETED'
        //             });
        //         }
        //         else if (data.status === "cancelled") {
        //             updateFields.cancelledAt = new Date();
        //         } else if (data.status === "onTheWay") {
        //             updateFields.onTheWayAt = new Date();
        //         }

        //         // Update the order with the new fields (like status, deliveredAt, etc.)
        //         const updatedOrder = await orderService.findAndUpdate({ _id: orderExist._id }, { $set: updateFields });

        //         console.log("updated order after set status delivered =====>>>>", updatedOrder);

        //         if (updatedOrder && orderExist.seller.socketId && orderExist.seller.socketStatus === 'yes') {
        //             io.sockets.to(orderExist.seller.socketId).emit("orderStatusByBuyer", updatedOrder);
        //         }

        //         // Acknowledge the seller that the order status was updated successfully
        //         return acknowledgement && acknowledgement({ success: true, orderData: updatedOrder, message: __("ORDER_STATUS_UPDATED_SUCCESSFULLY") });

        //     } catch (error) {
        //         console.log("error in update order status by Buyer ======>>>>", error);
        //         return acknowledgement && acknowledgement({ error: error });
        //     }
        // });

        socket.on('updateOrderStatusByBuyer', async function (data, acknowledgement) {
            try {
                const { orderId, status } = data;
        
                // Validate status input
                const validStatuses = ["delivered", "cancelled", "onTheWay"];
                if (!validStatuses.includes(status)) {
                    return acknowledgement && acknowledgement({ error: __("INVALID_STATUS") });
                }
        
                // Check if order exists
                const orderExist = await orderService.findOneWithDetails({ _id: orderId });
                if (!orderExist) {
                    return acknowledgement && acknowledgement({ error: __("ORDER_NOT_FOUND") });
                }
        
                // Fetch the related transaction
                const transactionData = await transactionService.findOne({ orderId: orderExist._id });
        
                // Prepare the update fields
                const updateFields = { status }; // Always update the status
                if (status === "delivered") {
                    updateFields.deliveredAt = new Date();
        
                    // Fetch seller's wallet balance
                    const sellerBalance = await userService.findOne({ _id: orderExist.seller });
                    if (!sellerBalance) {
                        return acknowledgement && acknowledgement({ error: __("SELLER_NOT_FOUND") });
                    }
        
                    // Calculate and update seller's wallet balance
                    const sellerEarning = parseFloat((sellerBalance.walletBalance + orderExist.amount).toFixed(2));
                    await userService.findAndUpdate(
                        { _id: orderExist.seller },
                        { $set: { walletBalance: sellerEarning } }
                    );
        
                    // Create a wallet transaction for the seller
                    await walletService.createOne({
                        userId: orderExist.seller,
                        order: orderExist._id,
                        transactionId: transactionData?.transactionId,
                        amount: orderExist.amount,
                        currency: orderExist.currency,
                        currencySymbol: orderExist.currencySymbol,
                        type: 'EARNING',
                        prevBalance: sellerBalance.walletBalance,
                        newBalance: sellerEarning,
                        status: 'COMPLETED'
                    });
                } else if (status === "cancelled") {
                    updateFields.cancelledAt = new Date();
                } else if (status === "onTheWay") {
                    updateFields.onTheWayAt = new Date();
                }
        
                // Update the order
                const updatedOrder = await orderService.findAndUpdate(
                    { _id: orderExist._id },
                    { $set: updateFields }
                );

                console.log("order updated when buyer change status to delivered ========>>>",updatedOrder)
        
                if (!updatedOrder) {
                    return acknowledgement && acknowledgement({ error: __("ORDER_UPDATE_FAILED") });
                }
        
                // Notify the seller via socket
                if (updatedOrder && orderExist.seller.socketId && orderExist.seller.socketStatus === 'yes') {
                    io.sockets.to(orderExist.seller.socketId).emit("orderStatusByBuyer", updatedOrder);
                }
        
                // Acknowledge success
                return acknowledgement && acknowledgement({
                    success: true,
                    orderData: updatedOrder,
                    message: __("ORDER_STATUS_UPDATED_SUCCESSFULLY")
                });
        
            } catch (error) {
                console.error("Error in update order status by Buyer:", error);
        
                // Respond with a user-friendly error message
                return acknowledgement && acknowledgement({
                    error: __("ERROR_UPDATING_ORDER_STATUS")
                });
            }
        });
        
        socket.on('disconnect', async (reason) => {
            console.log("socket Disconnected", socket.id);
            await userService.findAndUpdate({
                socketId: socket.id
            }, {
                socketId: null,
                socketConnectedAt: null,
                socketStatus: false
            });
        });
    });
}