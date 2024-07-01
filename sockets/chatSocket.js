const io = require('socket.io-emitter')({ host: '127.0.0.1', port: 3096 });
const UserService = require('../modules/users/services/user');
const OrderService = require('../modules/order/services/order');
const chatMessageServices = require('../modules/chat/services/chatMessage');
const ChatService = require('../modules/chat/services/chat');
const utils = require('../utils/globals');
const Push = require('../helper/pushNotification');

module.exports = function (socket) {
    socket.on("sendMessage", async function (data, acknowledgement) {
        try {
            console.log("sendMessage-------", data);

            data.date_created_utc = new Date();
            if (!data.sender || !data.receiver || !data.msg) {
                data.message = "Please fill all required fields";
                return acknowledgement(data);
            }

            const newMessage = await chatMessageServices.createOne({
                chatId: data.chatId,
                sender: data.sender,
                message: data.msg,
                type: 'text'
            });

            const populatedMessage = await newMessage
                .populate('sender', 'name profileImage')
                .populate('receiver', 'name profileImage')
                .execPopulate();

            io.to(data.receiver.toString()).emit("getMessage", populatedMessage);

            // Send push notification if receiver is not joined
            // const receiverData = await UserService.findOne(data.receiver).populate('store');
            // if (receiverData && !receiverData.socketStatus =='yes' && receiverData.store.firebase) {
            //     const fcmData = {
            //         orderId: data.orderId,
            //         type: "newMessage"
            //     };

            //     Push.sendPushToAll(receiverData.firebaseTokens, "New Message", data.msg, fcmData, receiverData.store.firebase);
            // }

            acknowledgement(populatedMessage);
        } catch (error) {
            console.error(error);
            acknowledgement({ error: "Failed to send message." });
        }
    });

    socket.on("messagesList", async function (data, acknowledgement) {
        try {
            console.log("messagesList---------", data);

            if (!data.sender || !data.receiver) {
                data.message = "Please fill all required fields";
                return acknowledgement(data);
            }

            const messages = await ChatService.find({
                $or: [
                    { sender: data.sender, receiver: data.receiver },
                    { sender: data.receiver, receiver: data.sender }
                ]
            })
                .populate('sender', 'name profileImage')
                .populate('receiver', 'name profileImage')
                .lean();

            await ChatService.updateMany({
                isRead: false,
                $or: [
                    { sender: data.sender, receiver: data.receiver },
                    { sender: data.receiver, receiver: data.sender }
                ]
            }, { $set: { isRead: true } });

            acknowledgement(messages);
        } catch (error) {
            console.error(error);
            acknowledgement({ error: "Failed to fetch messages." });
        }
    });

    socket.on("acceptBid", async function (data, acknowledgement) {
        try {

            console.log("acceptBid-------", data);

            // Create a new order when bid is accepted
            const newOrder = new Order({
                orderID: utils.generateRandomOrderID(20),
                product: data.productId,
                buyer: data.buyerId,
                seller: data.sellerId,
                amount: data.amount,
                quantity: data.quantity,
                buyerAddress: data.buyerAddress
            });

            const savedOrder = await OrderService.createOne(newOrder);

            // Notify the buyer and seller about the new order
            socket.to(data.buyerId.toString()).emit("orderCreated", savedOrder);
            socket.to(data.sellerId.toString()).emit("orderCreated", savedOrder);

            acknowledgement(savedOrder);
        } catch (error) {
            console.error("Error accepting bid:", error);
            acknowledgement({ error: "Failed to create order." });
        }
    });

}
