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
const notificationService = require('../modules/notification/services/notification.js');
const { sendNotification } = require('../lib/notification.js');
const utils = require('../utils/globals.js');

module.exports.setupSocket = async (server, app) => {
    var io = new Server(server, { cors: { origin: '*', } });
    app.set('socketio', io);

    io.on('connection', function (socket) {
        socket.setMaxListeners(1000000);
        console.log("Gautam socket connected Successfully", socket.id);
        userSocket(socket);

        // socket.on("sendMessagePrevious", async (data, acknowledgement) => {

        //     // if (!data.sellerId || !data.buyerId || !data.message || !data.productId || !data.sentBy ) {
        //     //     return acknowledgement({ message: __("PLEASE_FILL_ALL_REQUIRED_FIELD") });
        //     // }

        //     let chatExists = null;
        //     if (data.chatId) {
        //         chatExists = await chatMessageServices.findOne({ _id: data.chatId });
        //     }
        //     else {
        //         chatExists = await ChatService.findOne({
        //             buyerId: data.buyerId,
        //             sellerId: data.sellerId,
        //             productId: data.productId,
        //             status: "active"
        //         });
        //     }
        //     let messageResponse = null;
        //     if (chatExists) {
        //         let key = null;
        //         if (data.sentBy === "buyer") {
        //             key = "sellerUnreadCount";
        //         }
        //         else if (data.sentBy === "seller") {
        //             key = "buyerUnreadCount";
        //         }
        //         let messageData = {
        //             message: data.message,
        //             buyerId: data.buyerId,
        //             sellerId: data.sellerId,
        //             type: data.type,
        //             chatId: chatExists?._id,
        //             sentBy: data.sentBy,
        //             createdAt: new Date()
        //         }
        //         let message = await chatMessageServices.createOne(messageData);

        //         messageResponse = await chatMessageServices.findOne({ _id: message._id });

        //         await ChatService.updateById({
        //             _id: chatExists._id
        //         }, {
        //             $set: {
        //                 lastMessage: data.message,
        //             },
        //             $inc: {
        //                 [key]: 1
        //             }
        //         });
        //         acknowledgement && acknowledgement(messageResponse);
        //     }
        //     else {
        //         data.buyerId = data.buyerId,
        //             data.sellerId = data.sellerId,
        //             data.status = "active";
        //         data.lastMessage = data.message;
        //         data.productId = data.productId;

        //         if (data.sentBy === "seller") {
        //             data.buyerUnreadCount = 1;
        //             data.sellerUnreadCount = 0;
        //         }
        //         else if (data.sentBy === "buyer") {
        //             data.sellerUnreadCount = 1;
        //             data.buyerUnreadCount = 0;
        //         }

        //         chatExists = await ChatService.createOne(data);

        //         let messageData = {
        //             message: data.message,
        //             sellerId: data.sellerId,
        //             buyerId: data.buyerId,
        //             chatId: chatExists._id,
        //             type: data.type,
        //             sentBy: data.sentBy,
        //             createdAt: new Date()
        //         }

        //         let message = await chatMessageServices.createOne(messageData);
        //         messageResponse = await chatMessageServices.findOne({ _id: message._id });
        //         acknowledgement && acknowledgement(messageResponse);

        //     }

        //     console.log("our message Response are =====>>>", messageResponse);

        //     if (messageResponse.sellerId && messageResponse.sentBy === "buyer" &&
        //         messageResponse.sellerId?.socketStatus === "yes" && messageResponse.sellerId?.socketId) {
        //         io.sockets.to(messageResponse.sellerId.socketId).emit("newMessage", messageResponse);
        //         console.log("newMessage socket emit to buyer ====> ");
        //     }
        //     else if (messageResponse.buyerId && messageResponse.sentBy === "seller" &&
        //         messageResponse.buyerId?.socketStatus === "yes" && messageResponse.buyerId?.socketId) {
        //         io.sockets.to(messageResponse.buyerId.socketId).emit("newMessage", messageResponse);
        //         console.log("newMessage socket emit to seller ====> ");
        //     }

        //     //push notification for chat pending

        // });

        // previous sendMessage Listener
        // socket.on("sendMessage", async (data, acknowledgement) => {
        //     try {
        //         // Validate required fields
        //         if (!data.sellerId || !data.buyerId || !data.message || !data.productId || !data.sentBy) {
        //             return acknowledgement({ message: "Please fill all required fields." });
        //         }

        //         // Check if chat already exists
        //         let chatExists = null;
        //         if (data.chatId) {
        //             chatExists = await ChatService.findOne({ _id: data.chatId });
        //         } else {
        //             chatExists = await ChatService.findOne({
        //                 buyerId: data.buyerId,
        //                 sellerId: data.sellerId,
        //                 productId: data.productId,
        //                 status: "active"
        //             });
        //         }

        //         let messageResponse = null;
        //         let messageData = {
        //             message: data.message,
        //             buyerId: data.buyerId,
        //             sellerId: data.sellerId,
        //             type: data.type,
        //             sentBy: data.sentBy,
        //             createdAt: new Date(),
        //         };

        //         if (chatExists) {
        //             // Increment unread count for the opposite party
        //             const key = data.sentBy === "buyer" ? "sellerUnreadCount" : "buyerUnreadCount";

        //             // Save message with existing chatId
        //             messageData.chatId = chatExists._id;
        //             const message = await chatMessageServices.createOne(messageData);
        //             messageResponse = await chatMessageServices.findOne({ _id: message._id });

        //             // Update chat's last message and unread count
        //             await ChatService.updateById({
        //                 _id: chatExists._id
        //             }, {
        //                 $set: { lastMessage: data.message },
        //                 $inc: { [key]: 1 }
        //             });

        //             acknowledgement && acknowledgement(messageResponse);
        //         } else {
        //             // Creating a new chat if one doesn't exist
        //             const chatData = {
        //                 buyerId: data.buyerId,
        //                 sellerId: data.sellerId,
        //                 productId: data.productId, // Ensure productId is included
        //                 status: "active",
        //                 lastMessage: data.message,
        //                 buyerUnreadCount: data.sentBy === "seller" ? 1 : 0,
        //                 sellerUnreadCount: data.sentBy === "buyer" ? 1 : 0,
        //             };

        //             chatExists = await ChatService.createOne(chatData);

        //             // Save the first message in the newly created chat
        //             messageData.chatId = chatExists._id;
        //             const message = await chatMessageServices.createOne(messageData);
        //             messageResponse = await chatMessageServices.findOne({ _id: message._id });

        //             acknowledgement && acknowledgement(messageResponse);
        //         }

        //         // console.log("Message response: ", messageResponse);

        //         // Emit real-time message to the receiver
        //         if (messageResponse.sellerId && messageResponse.sentBy === "buyer" &&
        //             messageResponse.sellerId?.socketStatus === "yes" && messageResponse.sellerId?.socketId) {
        //             io.sockets.to(messageResponse.sellerId.socketId).emit("newMessage", messageResponse);
        //             // console.log("newMessage socket emitted to seller.");
        //         } else if (messageResponse.buyerId && messageResponse.sentBy === "seller" &&
        //             messageResponse.buyerId?.socketStatus === "yes" && messageResponse.buyerId?.socketId) {
        //             io.sockets.to(messageResponse.buyerId.socketId).emit("newMessage", messageResponse);
        //             // console.log("newMessage socket emitted to buyer.");
        //         }

        //         // Optional: Handle push notifications for chat (if implemented)

        //     } catch (error) {
        //         console.error("Error in sendMessage socket: ", error);
        //         acknowledgement && acknowledgement({ error: "Failed to send message." });
        //     }
        // });

        // updated sendMessage Listener with audio video and text

        // socket.on("sendMessage", async (data, acknowledgement) => {
        //     try {
        //         // Validate required fields
        //         if (!data.sellerId || !data.buyerId || !data.type || !data.sentBy || !data.productId) {
        //             return acknowledgement({ message: "Please fill all required fields." });
        //         }

        //         // Validate type and corresponding field
        //         const validTypes = ['text', 'bid', 'image', 'video', 'audio'];
        //         if (!validTypes.includes(data.type)) {
        //             return acknowledgement({ message: "Invalid message type provided." });
        //         }

        //         // Ensure the corresponding field for the type is present in the data
        //         const typeFieldMap = {
        //             text: 'message',
        //             bid: 'bid',
        //             image: 'image',
        //             video: 'video',
        //             audio: 'audio',
        //         };
        //         const fieldToUpdate = typeFieldMap[data.type];
        //         if (!data[fieldToUpdate]) {
        //             return acknowledgement({ message: `Field '${fieldToUpdate}' is required for type '${data.type}'.` });
        //         }

        //         // Check if chat already exists
        //         let chatExists = null;
        //         if (data.chatId) {
        //             chatExists = await ChatService.findOne({ _id: data.chatId });
        //         } else {
        //             chatExists = await ChatService.findOne({
        //                 buyerId: data.buyerId,
        //                 sellerId: data.sellerId,
        //                 productId: data.productId,
        //                 status: "active"
        //             });
        //         }

        //         let messageResponse = null;
        //         let messageData = {
        //             buyerId: data.buyerId,
        //             sellerId: data.sellerId,
        //             type: data.type,
        //             sentBy: data.sentBy,
        //             [fieldToUpdate]: data[fieldToUpdate], // Dynamically assign the correct field
        //             createdAt: new Date(),
        //         };

        //         if (chatExists) {
        //             // Increment unread count for the opposite party
        //             const key = data.sentBy === "buyer" ? "sellerUnreadCount" : "buyerUnreadCount";

        //             // Save message with existing chatId
        //             messageData.chatId = chatExists._id;
        //             const message = await chatMessageServices.createOne(messageData);
        //             messageResponse = await chatMessageServices.findOne({ _id: message._id });

        //             // Update chat's last message and unread count
        //             const lastMessagePreview = data.type === 'text' ? data.message : `[${data.type.toUpperCase()}]`;
        //             await ChatService.updateById(
        //                 { _id: chatExists._id },
        //                 {
        //                     $set: { lastMessage: lastMessagePreview },
        //                     $inc: { [key]: 1 }
        //                 }
        //             );

        //             acknowledgement && acknowledgement(messageResponse);
        //         } else {
        //             // Creating a new chat if one doesn't exist
        //             const lastMessagePreview = data.type === 'text' ? data.message : `[${data.type.toUpperCase()}]`;
        //             const chatData = {
        //                 buyerId: data.buyerId,
        //                 sellerId: data.sellerId,
        //                 productId: data.productId, // Ensure productId is included
        //                 status: "active",
        //                 lastMessage: lastMessagePreview,
        //                 buyerUnreadCount: data.sentBy === "seller" ? 1 : 0,
        //                 sellerUnreadCount: data.sentBy === "buyer" ? 1 : 0,
        //             };

        //             chatExists = await ChatService.createOne(chatData);

        //             // Save the first message in the newly created chat
        //             messageData.chatId = chatExists._id;
        //             const message = await chatMessageServices.createOne(messageData);
        //             messageResponse = await chatMessageServices.findOne({ _id: message._id });

        //             acknowledgement && acknowledgement(messageResponse);
        //         }

        //         // Emit real-time message to the receiver
        //         // if (messageResponse.sellerId && messageResponse.sentBy === "buyer" &&
        //         //     messageResponse.sellerId?.socketStatus === "yes" && messageResponse.sellerId?.socketId) {
        //         //     io.sockets.to(messageResponse.sellerId.socketId).emit("newMessage", messageResponse);

        //         //     //Notification Send to the Seller for chat optional
        //         //     if (messageResponse.sellerId.firebaseToken) {
        //         //         console.log("in sent msg from msgRes in seller firbase token are 318 ===>>>", messageResponse.sellerId.firebaseToken);
        //         //         const receiverMessage = data.type === 'text' ? data.message : `[${data.type.toUpperCase()}]`;
        //         //         sendNotification(messageResponse.sellerId.firebaseToken, "New Message Received", receiverMessage, {
        //         //             type: "New_chat_message",
        //         //             data: messageResponse
        //         //         });
        //         //     }

        //         // } else if (messageResponse.buyerId && messageResponse.sentBy === "seller" &&
        //         //     messageResponse.buyerId?.socketStatus === "yes" && messageResponse.buyerId?.socketId) {
        //         //     io.sockets.to(messageResponse.buyerId.socketId).emit("newMessage", messageResponse);

        //         //     // Notification send to the Buyer for chat optional
        //         //     if (messageResponse.buyerId.firebaseToken) {
        //         //         console.log("in sent msg from msgRes in buyer firbase token are 332 ===>>>", messageResponse.buyerId.firebaseToken);
        //         //         const receiverMessage = data.type === 'text' ? data.message : `[${data.type.toUpperCase()}]`;
        //         //         sendNotification(messageResponse.buyerId.firebaseToken, "New Message Received", receiverMessage, {
        //         //             type: "New_chat_message",
        //         //             data: messageResponse
        //         //         })
        //         //     }
        //         // }

        //         // New way to emit and send Notification 9 Dec
        //         // Emit real-time message
        //         io.sockets.to(messageResponse.sentBy === "buyer" ? messageResponse.sellerId?.socketId : messageResponse.buyerId.socketId).emit("newMessage", messageResponse);

        //         // Send Notification to the Receiver
        //         const receiverToken = data.sentBy === "buyer" ? messageResponse.sellerId.firebaseToken : messageResponse.buyerId.firebaseToken;
        //         const receiverTitle = data.sentBy === "buyer" ? messageResponse.sellerId.name : messageResponse.buyerId.name;
        //         const receiverMessage = data.type === 'text' ? data.message : `[${data.type.toUpperCase()}]`;

        //         await sendNotification(receiverToken, receiverTitle, receiverMessage, {
        //             type: "chatNotify",
        //             data: messageResponse,
        //         });

        //         const senderHasActiveSocket = data.sentBy === "buyer" ? messageResponse.sellerId?.socketId : messageResponse.buyerId?.socketId;

        //         console.log("Buyer Socket ID:", messageResponse.buyerId?.socketId);
        //         console.log("Buyer Socket Status:", messageResponse.buyerId?.socketStatus);
        //         console.log("Seller Socket ID:", messageResponse.sellerId?.socketId);
        //         console.log("Seller Socket Status:", messageResponse.sellerId?.socketStatus);
        //         console.log("Sender Has Active Socket ======>>>>>>:", senderHasActiveSocket);

        //         // Only send notification if the sender does NOT have an active socket
        //         if (!senderHasActiveSocket) {
        //             // Save notification data in the database
        //             let notificationCreated = await notificationService.createOne({
        //                 user: data.sentBy === "buyer" ? messageResponse.sellerId : messageResponse.buyerId,
        //                 title: receiverTitle,
        //                 message: receiverMessage,
        //                 type: 'chatNotify',
        //                 product: data.productId,
        //                 sender: data.sentBy === "buyer" ? messageResponse.buyerId : messageResponse.sellerId
        //             });

        //             console.log("Notification Created ======>>>>", notificationCreated);
        //         }

        //     } catch (error) {
        //         console.error("Error in sendMessage socket: ", error);
        //         acknowledgement && acknowledgement({ error: "Failed to send message." });
        //     }
        // });

        socket.on("sendMessage", async (data, acknowledgement) => {
            try {
                // Validate required fields
                if (!data.sellerId || !data.buyerId || !data.type || !data.sentBy || !data.productId) {
                    return acknowledgement({ message: "Please fill all required fields." });
                }

                // Validate type and corresponding field
                const validTypes = ['text', 'bid', 'image', 'video', 'audio'];
                if (!validTypes.includes(data.type)) {
                    return acknowledgement({ message: "Invalid message type provided." });
                }

                // Ensure the corresponding field for the type is present in the data
                const typeFieldMap = {
                    text: 'message',
                    bid: 'bid',
                    image: 'image',
                    video: 'video',
                    audio: 'audio',
                };
                const fieldToUpdate = typeFieldMap[data.type];
                if (!data[fieldToUpdate]) {
                    return acknowledgement({ message: `Field '${fieldToUpdate}' is required for type '${data.type}'.` });
                }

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
                    buyerId: data.buyerId,
                    sellerId: data.sellerId,
                    type: data.type,
                    sentBy: data.sentBy,
                    [fieldToUpdate]: data[fieldToUpdate], // Dynamically assign the correct field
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
                    const lastMessagePreview = data.type === 'text' ? data.message : `[${data.type.toUpperCase()}]`;
                    await ChatService.updateById(
                        { _id: chatExists._id },
                        {
                            $set: { lastMessage: lastMessagePreview },
                            $inc: { [key]: 1 }
                        }
                    );

                    acknowledgement && acknowledgement(messageResponse);
                } else {
                    // Creating a new chat if one doesn't exist
                    const lastMessagePreview = data.type === 'text' ? data.message : `[${data.type.toUpperCase()}]`;
                    const chatData = {
                        buyerId: data.buyerId,
                        sellerId: data.sellerId,
                        productId: data.productId, // Ensure productId is included
                        status: "active",
                        lastMessage: lastMessagePreview,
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

                // Emit real-time message to the receiver
                // if (messageResponse.sellerId && messageResponse.sentBy === "buyer" &&
                //     messageResponse.sellerId?.socketStatus === "yes" && messageResponse.sellerId?.socketId) {
                //     io.sockets.to(messageResponse.sellerId.socketId).emit("newMessage", messageResponse);

                //     //Notification Send to the Seller for chat optional
                //     if (messageResponse.sellerId.firebaseToken) {
                //         console.log("in sent msg from msgRes in seller firbase token are 318 ===>>>", messageResponse.sellerId.firebaseToken);
                //         const receiverMessage = data.type === 'text' ? data.message : `[${data.type.toUpperCase()}]`;
                //         sendNotification(messageResponse.sellerId.firebaseToken, "New Message Received", receiverMessage, {
                //             type: "New_chat_message",
                //             data: messageResponse
                //         });
                //     }

                // } else if (messageResponse.buyerId && messageResponse.sentBy === "seller" &&
                //     messageResponse.buyerId?.socketStatus === "yes" && messageResponse.buyerId?.socketId) {
                //     io.sockets.to(messageResponse.buyerId.socketId).emit("newMessage", messageResponse);

                //     // Notification send to the Buyer for chat optional
                //     if (messageResponse.buyerId.firebaseToken) {
                //         console.log("in sent msg from msgRes in buyer firbase token are 332 ===>>>", messageResponse.buyerId.firebaseToken);
                //         const receiverMessage = data.type === 'text' ? data.message : `[${data.type.toUpperCase()}]`;
                //         sendNotification(messageResponse.buyerId.firebaseToken, "New Message Received", receiverMessage, {
                //             type: "New_chat_message",
                //             data: messageResponse
                //         })
                //     }
                // }

                // New way to emit and send Notification 9 Dec
                // Emit real-time message
                io.sockets.to(messageResponse.sentBy === "buyer" ? messageResponse.sellerId?.socketId : messageResponse.buyerId.socketId).emit("newMessage", messageResponse);

                // Send Notification to the Receiver
                const receiverToken = data.sentBy === "buyer" ? messageResponse.sellerId.firebaseToken : messageResponse.buyerId.firebaseToken;
                const receiverTitle = data.sentBy === "buyer" ? messageResponse.sellerId.name : messageResponse.buyerId.name;
                const receiverMessage = data.type === 'text' ? data.message : `[${data.type.toUpperCase()}]`;

                await sendNotification(receiverToken, receiverTitle, receiverMessage, {
                    type: "chatNotify",
                    data: messageResponse,
                });

                const senderHasActiveSocket = data.sentBy === "buyer" ? messageResponse.sellerId?.socketId : messageResponse.buyerId?.socketId;

                console.log("Buyer Socket ID:", messageResponse.buyerId?.socketId);
                console.log("Buyer Socket Status:", messageResponse.buyerId?.socketStatus);
                console.log("Seller Socket ID:", messageResponse.sellerId?.socketId);
                console.log("Seller Socket Status:", messageResponse.sellerId?.socketStatus);
                console.log("Sender Has Active Socket ======>>>>>>:", senderHasActiveSocket);

                // Only send notification if the sender does NOT have an active socket
                if (!senderHasActiveSocket) {
                    // Save notification data in the database
                    let notificationCreated = await notificationService.createOne({
                        user: data.sentBy === "buyer" ? messageResponse.sellerId : messageResponse.buyerId,
                        title: receiverTitle,
                        message: receiverMessage,
                        type: 'chatNotify',
                        product: data.productId,
                        sender: data.sentBy === "buyer" ? messageResponse.buyerId : messageResponse.sellerId
                    });

                    console.log("Notification Created ======>>>>", notificationCreated);

                    const unread = await utils.incrementUnreadNotificationCount(notificationCreated.user);

                    console.log("message count incremented =====>>>", unread);
                }

            } catch (error) {
                console.error("Error in sendMessage socket: ", error);
                acknowledgement && acknowledgement({ error: "Failed to send message." });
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

                // console.log("bids Available in seller account =====>>>", bidAvail);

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

                    // console.log("our updated bid are ====>>>", updatedBid);

                    if (updatedBid && updatedBid?.receiver?.socketStatus === "yes" && updatedBid?.receiver?.socketId) {
                        io.sockets.to(updatedBid.receiver.socketId).emit("updatedBidIncoming", updatedBid);
                        // console.log("updatedBidIncoming socket emitted to Buyer");

                    }
                    else {
                        console.log("Something went wrong");
                    }

                    // Notification Send to the Buyer
                    await sendNotification(updatedBid?.receiver?.firebaseToken, "Updated Bid Received", `A Updated bid of ${data.bidAmount} has been re-placed on your product.`, {
                        type: "updatedBid",
                        data: updatedBid
                    });

                    // Here I have to Save Notification Data in my Database
                    let notificationCreated = await notificationService.createOne({
                        user: updatedBid.receiver._id,
                        title: "Updated Bid Received",
                        message: `A Updated bid of ${data.bidAmount} has been re-placed on your product.`,
                        type: 'updatedBid',
                        product: data.productId,
                        sender: data.sellerId
                    });
                    console.log("Notification Data created for Seller Place Bids ====>>>", notificationCreated);

                    // Increment the unread notification count for the buyer
                    await utils.incrementUnreadNotificationCount(notificationCreated.user);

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
                await sendNotification(bidData?.receiver?.firebaseToken, "New Bid Received", `A new bid of ${data.bidAmount} has been placed on your product.`, {
                    type: "placeBid",
                    data: bidData
                });

                // Here I have to save Notification Data in Database
                let notificationCreated = await notificationService.createOne({
                    user: bidData.receiver._id,
                    title: "New Bid Received",
                    message: `A new bid of ${data.bidAmount} has been placed on your product.`,
                    type: 'placeBid',
                    product: data.productId,
                    sender: data.sellerId
                });
                console.log("Notification Create for New Bid Received =====>>>", notificationCreated);

                const increment = await utils.incrementUnreadNotificationCount(notificationCreated.user);

                console.log("when seller place bid then increment count in user ===>>>", increment);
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

                // Emit a real-time update to the buyer's socket
                if (bidCancelled && bid.receiver && bid.receiver.socketId && bid.receiver.socketStatus === "yes") {
                    io.sockets.to(bid.receiver.socketId).emit("bidCancelled", bidCancelled); // in frontend side (.emit) will the listener && in backend side (.emit) will be emitter or emit
                }

                // Notification send Buyer about Bid Cancellation
                await sendNotification(bid.receiver.firebaseToken, "Bid Cancelled", `A bid of ${bid.bidAmount} has been cancelled by Bidder on your product.`, {
                    type: "bidCancelled",
                    data: bidCancelled
                });

                // Here I have to Save Notification Data in Database
                let notificationCreated = await notificationService.createOne({
                    user: bid.receiver._id,
                    title: "Bid Cancelled",
                    message: `A new bid of ${data.bidAmount} has been placed on your product.`,
                    type: 'bidCancelled',
                    product: bid.product._id,
                    sender: bid.bidder._id,
                });
                console.log("Notification Data Created for bidCancelled =====>>>>", notificationCreated);

                let incrementCount = await utils.incrementUnreadNotificationCount(notificationCreated.user);

                console.log("incrment count when sellerCancelled bid ====>>>", incrementCount);
                // Acknowledge the buyer that the bid was rejected successfully
                return acknowledgement && acknowledgement({ success: true, bidData: bid, message: __("YOUR_BID_HAS_BEEN_CANCELLED") });

            } catch (error) {
                console.error("Error in rejecting bids ======>>>>", error);
                return acknowledgement && acknowledgement({ error: "Error occurred while cancelling the bid" });
            }
        });

        // socket.on('buyerAcceptBids', async function (data, acknowledgement) {
        //     try {
        //         const { bidId } = data;
        //         // Fetch bid and populate related data
        //         const bid = await bidService.findOne({ _id: bidId }); // populate('product bidder receiver');
        //         if (!bid) {
        //             return acknowledgement && acknowledgement({ error: __("BID_NOT_FOUND") });
        //         }

        //         if (bid.status !== 'sent') {
        //             return acknowledgement && acknowledgement({
        //                 error: __(`YOUR_BID_ALREADY_PROCESSED_AND_STATUS_IS_${bid.status}`),
        //                 data: bid,
        //             });
        //         }

        //         const product = bid.product;
        //         const buyer = bid.receiver; // Buyer
        //         const seller = bid.bidder; // Seller

        //         // Create an order
        //         const order = await orderService.createOne({
        //             orderID: utils.generateRandomOrderID(18),
        //             product: product._id,
        //             buyer: buyer._id,
        //             seller: seller._id,
        //             amount: bid.bidAmount,
        //             quantity: product.quantity,
        //             currency: product.currency,
        //             currencySymbol: product.currencySymbol,
        //             confirmedAt: new Date(),
        //         });

        //         ///what ever action is performed by client we use api
        //         // Update bid status to 'accepted' // when order payment is successfully by buyer then we have to update bid status
        //         const bidStatusUpdated = await bidService.findAndUpdate(
        //             { _id: bid._id },
        //             { $set: { status: 'accepted', order: order._id } }
        //         );

        //         // Notify bidders whose bids were not accepted
        //         if (bidStatusUpdated && bidStatusUpdated.product) {
        //             const allBids = bidStatusUpdated.product.bids; // Assuming this is an array of bids
        //             const notAcceptedBids = allBids.filter(bid => bid.status === 'sent');

        //             // Update the status of 'sent' bids to 'not_accepted'
        //             await Promise.all(
        //                 notAcceptedBids.map(async bid => {
        //                     await bidService.findAndUpdate({ _id: bid._id }, { $set: { status: 'not_accepted' } });

        //                     // Emit a message to the bidder about the status change
        //                     if (bid.bidder?.socketId && bid.bidder.socketStatus === "yes") {
        //                         io.sockets.to(bid.bidder.socketId).emit("bidNotAccepted", "Your bid was not accepted.");
        //                         console.log(`Message sent to bidder: ${bid.bidder.name} (${bid.bidder.socketId})`);
        //                     } else {
        //                         console.warn(`Bidder for bid ID ${bid._id} does not have a valid socketId.`);
        //                     }
        //                 })
        //             );
        //         }

        //         // Notify buyer and seller about order creation
        //         if (order && buyer?.socketId && buyer.socketStatus === "yes") {
        //             io.sockets.to(buyer.socketId).emit("orderCreated", order);
        //         }

        //         if (order && seller?.socketId && seller.socketStatus === "yes") {
        //             io.sockets.to(seller.socketId).emit("orderCreated", order);
        //         }

        //         // Update product availability and notify the seller
        //         const productClose = await productService.findAndUpdate(
        //             { _id: product._id },
        //             { $set: { buyer: buyer._id, productAvailable: false } }
        //         );

        //         // Send a notification to the seller
        //         // const sellerUser = await userService.findOne({ _id: seller._id });
        //         // if (sellerUser && sellerUser.firebaseToken) {
        //         //     await sendBidAcceptedNotification(sellerUser.firebaseToken, bid._id, seller._id, buyer._id);
        //         // }

        //         if (productClose && seller?.socketId && seller.socketStatus === "yes") {
        //             io.sockets.to(seller.socketId).emit('bidAccepted', {
        //                 productId: product._id,
        //                 bidAmount: bid.bidAmount,
        //                 buyerId: buyer._id,
        //                 bidId: bid._id,
        //                 orderId: order.orderID,
        //             });
        //         }

        //         // Acknowledge success
        //         return acknowledgement && acknowledgement({
        //             success: true,
        //             bidId: bid._id,
        //             orderCreated: order,
        //             message: "Your bid has been accepted",
        //         });

        //     } catch (error) {
        //         console.error("Error in accepting bids of buyer:", error);
        //         return acknowledgement && acknowledgement({
        //             error: "Error occurred while accepting the bid",
        //         });
        //     }
        // });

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

                // Emit a real-time update to the seller's socket
                if (bidRejected && bid.bidder.socketId && bid.bidder.socketStatus === "yes") {
                    io.sockets.to(bid.bidder.socketId).emit("bidRejected", bid);
                }

                // SendNotification to the BidRejection to Seller :- 
                await sendNotification(bid.bidder.firebaseToken, "Bid Rejected", `Your bid of Price ${bid.bidAmount} has been rejected.`, {
                    type: "bidReject",
                    data: bid
                });

                // Here I have to save Notification Data in Database
                let notificationCreated = await notificationService.createOne({
                    user: bid.bidder._id,
                    title: "Bid Rejected",
                    message: `Your bid of Price ${bid.bidAmount} has been rejected.`,
                    type: 'bidReject',
                    product: bid.product._id,
                    sender: bid.receiver._id,
                });
                console.log("Notification Data Created in bidReject ====>>>", notificationCreated);

                await utils.incrementUnreadNotificationCount(notificationCreated.user);
                // Acknowledge the buyer that the bid was rejected successfully
                return acknowledgement && acknowledgement({ success: true, bidData: bid, message: __("YOUR_BID_HAS_BEEN_REJECTED") });

            } catch (error) {
                console.error("Error in rejecting bids ======>>>>", error);
                return acknowledgement && acknowledgement({ error: "Error occurred while rejecting the bid" });
            }
        });

        socket.on('updateOrderStatusBySeller', async function (data, acknowledgement) {
            try {
                const orderExist = await orderService.findOneWithDetails({ _id: data.orderId });
                // console.log("our existed order is ", orderExist);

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

                // SendNotification to the buyer about Order Status Changed :- 
                await sendNotification(orderExist.buyer.firebaseToken, "Order Status Changed", `Your Order Status has been Changed to ${data.status} `, {
                    type: "orderStatusUpdateBySeller",
                    data: updatedOrder
                });

                // Here I have to save Notification data in Database
                let notificationCreated = await notificationService.createOne({
                    user: orderExist.buyer._id,
                    title: "Order Status Changed",
                    message: `Your Order Status has been Changed to ${data.status} `,
                    type: 'orderStatusUpdateBySeller',
                    product: orderExist.product._id,
                    sender: orderExist.seller._id,
                    orderId: orderExist._id,
                });

                console.log("Notification Data created in order Status updated by Seller ====>>>", notificationCreated);

                await utils.incrementUnreadNotificationCount(notificationCreated.user);
                // Acknowledge the buyer that the order status was updated successfully
                return acknowledgement && acknowledgement({ success: true, orderData: updatedOrder, message: __("ORDER_STATUS_UPDATED_SUCCESSFULLY") });

            } catch (error) {
                console.log("error in update order status by seller ========>>>>>", error);
                return acknowledgement && acknowledgement({ error: error });
            }
        });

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

                // console.log("order updated when buyer change status to delivered ========>>>", updatedOrder)

                if (!updatedOrder) {
                    return acknowledgement && acknowledgement({ error: __("ORDER_UPDATE_FAILED") });
                }

                // Notify the seller via socket
                if (updatedOrder && orderExist.seller.socketId && orderExist.seller.socketStatus === 'yes') {
                    io.sockets.to(orderExist.seller.socketId).emit("orderStatusByBuyer", updatedOrder);
                }

                // Send Notification to the Seller
                await sendNotification(orderExist.seller.firebaseToken, "Order Status Changed", `Your Order Status has been Changed to ${data.status} `, {
                    type: "orderStatusUpdateBySeller",
                    data: updatedOrder
                });

                // Here I have to save Notification data in Database
                let notificationCreated = await notificationService.createOne({
                    user: orderExist.seller._id,
                    title: "Order Status Changed",
                    message: `Your Order Status has been Changed to ${data.status} `,
                    type: 'orderStatusUpdateBySeller',
                    product: orderExist.product._id,
                    sender: orderExist.buyer._id,
                    orderId: orderExist._id,
                });

                console.log("Notification Data created in order Status updated by Buyer ====>>>", notificationCreated);
                await utils.incrementUnreadNotificationCount(notificationCreated.user);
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
            await userService.updateBySocketId({
                socketId: socket.id
            }, {
                socketId: null,
                socketConnectedAt: null,
                socketStatus: "no"
            });
        });
    });
}