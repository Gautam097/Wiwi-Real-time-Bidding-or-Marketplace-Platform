const io = require('socket.io-emitter')({ host: '127.0.0.1', port: 6379 });
const OrderService = require('../modules/order/services/order');
const chatMessageServices = require('../modules/chat/services/chatMessage');
const ChatService = require('../modules/chat/services/chat');
const utils = require('../utils/globals');
const Push = require('../utils/pushNotification')

module.exports = function (socket) {
    socket.on("sendMessage", async function (data, acknowledgement) {
        try {
            console.log("sendMessage-------", data);

            if (!data.sender || !data.receiver || !data.message) {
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
            await ChatService.findAndUpdate({ _id: chat._id }, { $set: { lastMessage: data.message } });

            const populatedMessage = await newMessage
                .populate('sender', 'name profileImage')

            io.to(data.receiver.toString()).emit("getMessage", populatedMessage);

            // Send push notification if receiver is not joined
            // const receiverData = await UserService.findOne({_id: data.receiver}).populate('store');
            // if (receiverData && !receiverData.socketStatus =='yes' && receiverData.store.firebase) {
            //     const fcmData = {
            //         message: data.message,
            //         type: "newMessage"
            //     };

            //     Push.sendPushToAll(receiverData.firebaseToken, "New Message", data.message, fcmData, receiverData.store.firebase);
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
                .populate('sender', 'name profileImage')
                .lean();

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

            // const chatexist = await chatMessageServices.findOne({
            //     sender: data.sender,
            //     message: data.message,
            //     type: 'text'
            // })

            // const newBid = await chatMessageServices.updateById({ chatId: chatexist._id }, {
            //     $set: {
            //         sender: data.sender,
            //         message: data.message,
            //         type: 'Bid'
            //     }
            // });

            const savedOrder = await OrderService.createOne(newOrder);

            socket.to(data.buyerId.toString()).emit("orderCreated", savedOrder);
            socket.to(data.sellerId.toString()).emit("orderCreated", savedOrder);

            acknowledgement(savedOrder);
        } catch (error) {
            console.error("Error accepting bid:", error);
            acknowledgement({ error: "Failed to create order." });
        }
    });
    socket.on('buyerSocket', async (data, acknowledgement) => {

        console.log("========connection of BuyerSocket=========", data);

        try {
            socket.type = "buyer";
            socket.userId = data.buyerId;
            if (data.buyerId) {
                socket.join(data.buyerId.toString());
                console.log("Buyer socket joined ::::", data.buyerId);

                // Here I have to update user model three fields

            }
            acknowledgement(data);
        } catch (err) {
            acknowledgement(data);
        }
    });
};

