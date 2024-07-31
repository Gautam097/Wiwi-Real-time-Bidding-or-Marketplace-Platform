const io = require('socket.io-emitter')({ host: '127.0.0.1', port: 6379 });
const OrderService = require('../modules/order/services/order');
const chatMessageServices = require('../modules/chat/services/chatMessage');
const UserService = require('../modules/users/services/user');
const ChatService = require('../modules/chat/services/chat');
const utils = require('../utils/globals');
const Push = require('../utils/pushNotification');
const { sendChatNotification, sendBidAcceptedNotification } = require('../modules/notification/services/notificationServices');

module.exports = function (socket) {
    socket.on("sendMessage", async function (data, acknowledgement) {
        try {
            console.log("sendMessage-------", data);
            if (!data.sender || !data.receiver || !data.message || !data.product) {
                data.message = "Please fill all required fields";
                return acknowledgement(data);
            }
            let chat = await ChatService.findOne({
                $or: [
                    { buyer: data.sender, seller: data.receiver, product: data.product },
                    { buyer: data.receiver, seller: data.sender, product: data.product }
                ]
            });

            if (!chat) {
                chat = await ChatService.createOne({
                    buyer: data.sender,
                    seller: data.receiver,
                    product: data.product,
                    lastMessage: data.message
                });
            }
            const newMessage = await chatMessageServices.createOne({
                chatId: chat._id,
                sender: data.sender,
                message: data.message,
                type: 'text'
            });
            chat.lastMessage = data.message;

            const msg = await ChatService.findAndUpdate({ _id: chat._id }, { $set: { lastMessage: data.message } });
            console.log("msg--------", msg)

            io.to(data.receiver.toString()).emit("getMessage", msg);

            // Send push notification if receiver is not joined
            // const receiverData = await UserService.findOne({ _id: data.receiver });

            // if (receiverData && !receiverData.socketStatus == 'yes') {
            //     const fcmData = {
            //         message: data.message,
            //         type: "newMessage"
            //     };

            //     Push.sendPushToAll(receiverData.firebaseToken, "New Message", data.message, fcmData);
            // }

            // Send a push notification
            const user = await UserService.findOne({ _id: data.receiver });
            if (user && user.firebaseToken && !socketStatus === 'yes') { // Check if the user has an FCM token
                await sendChatNotification(user.firebaseToken, data.message, data.receiver, data.sender);
            }

            acknowledgement(msg);

        } catch (error) {
            console.error(error);
            acknowledgement({ error: "Failed to send message." });
        }
    });

    socket.on("messagesList", async function (data, acknowledgement) {
        try {
            console.log("messagesList---------", data);

            if (!data.sender || !data.receiver || !data.product) {
                data.message = "Please fill all required fields";
                return acknowledgement(data);
            }

            const chat = await ChatService.findOne({
                $or: [
                    { buyer: data.sender, seller: data.receiver, product: data.product },
                    { buyer: data.receiver, seller: data.sender, product: data.product }
                ]
            });

            if (!chat) {
                return acknowledgement({ messages: [] });
            }

            const messages = await chatMessageServices.find({ chatId: chat._id })

            await chatMessageServices.updateMany({
                chatId: chat._id,
                read: false,
                sender: { $ne: data.sender }
            }, { $set: { read: true } });

            acknowledgement(messages);
        } catch (error) {
            console.error(error);
            acknowledgement({ error: "Failed to fetch messages." });
        }
    });

    socket.on("acceptBid", async function (data, acknowledgement) {
        try {
            console.log("acceptBid-------", data);

            const newOrder = {
                orderID: utils.generateRandomOrderID(20),
                product: data.productId,
                buyer: data.buyerId,
                seller: data.sellerId,
                amount: data.amount,
                quantity: data.quantity,
                buyerAddress: data.buyerAddress
            };

            const savedOrder = await OrderService.createOne(newOrder);

            socket.to(data.buyerId.toString()).emit("orderCreated", savedOrder);
            socket.to(data.sellerId.toString()).emit("orderCreated", savedOrder);

            // Fetch seller's user information
            const seller = await UserService.findOne({ _id: data.sellerId }); // Replace with actual method to find user
            if (seller && seller.firebaseToken) {
                // Send bid acceptance push notification to the seller
                await sendBidAcceptedNotification(seller.firebaseToken, savedOrder.orderID, data.sellerId, data.buyerId);
            }

            acknowledgement(savedOrder);
        } catch (error) {
            console.error("Error accepting bid:", error);
            acknowledgement({ error: "Failed to create order." });
        }
    });

};

