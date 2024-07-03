const userService = require('../modules/users/services/user');
const ObjectId = require('objectid');
const ChatService = require('../modules/chat/services/chat');
const io = require('socket.io-emitter')({ host: '127.0.0.1', port: 6379 });
const ChatMessageService = require('../modules/chat/services/chatMessage');

module.exports = function (socket) {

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

    socket.on("joinChatRoomBuyer", async (data, acknowledgement) => {
        try {
            console.log("joinChatRoomUser---------", data);
            if (data.userId) {
                await userService.findAndUpdate({ _id: data.userId }, { $set: { socketStatus: "yes" } });
            }
            acknowledgement({ success: true, data: data });
        } catch (error) {
            acknowledgement({ success: false, data: data });
        }
    });

    socket.on("leaveChatRoomBuyer", async (data, acknowledgement) => {
        console.log("leaveChatRoomUser--------", data);
        try {
            if (data.userId) {
                await userService.findAndUpdate({ _id: data.userId }, { $set: { socketStatus: "no" } });
            }
            acknowledgement({ success: true, data: data });
        } catch (error) {
            console.log("error--------", error);
            acknowledgement({ success: false, data: data });
        }
    });

    // socket.on("sendMessage", async (data, acknowledgement) => {
    //     try {
    //         console.log("sendMessage-------", data);

    //         if (!data.sender || !data.receiver || !data.message) {
    //             return acknowledgement({ error: "Please fill all required fields" });
    //         }

    //         let chat = await ChatService.findOne({
    //             $or: [
    //                 { buyer: data.sender, seller: data.receiver, product: data.product },
    //                 { buyer: data.receiver, seller: data.sender, product: data.product }
    //             ]
    //         });

    //         if (!chat) {
    //             chat = await ChatService.createOne({
    //                 buyer: data.sender,
    //                 seller: data.receiver,
    //                 product: data.product,
    //                 lastMessage: data.message
    //             });
    //         }

    //         const newMessage = await ChatMessageService.createOne({
    //             chatId: chat._id,
    //             sender: data.sender,
    //             message: data.message,
    //             type: 'text'
    //         });

    //         chat.lastMessage = data.message;
    //         await ChatService.findAndUpdate({ _id: chat._id }, { $set: { lastMessage: data.message } });

    //         io.to(data.receiver.toString()).to(data.sender.toString()).emit("getMessage", newMessage);
    //         acknowledgement(newMessage);
    //     } catch (error) {
    //         console.error(error);
    //         acknowledgement({ error: "Failed to send message." });
    //     }
    // });

    // socket.on("messagesList", async (data, acknowledgement) => {
    //     try {
    //         console.log("messagesList---------", data);

    //         if (!data.sender || !data.receiver) {
    //             return acknowledgement({ error: "Please fill all required fields" });
    //         }

    //         const chat = await ChatService.findOne({
    //             $or: [
    //                 { buyer: data.sender, seller: data.receiver, product: data.product },
    //                 { buyer: data.receiver, seller: data.sender, product: data.product }
    //             ]
    //         });

    //         if (!chat) {
    //             return acknowledgement({ messages: [] });
    //         }

    //         const messages = await ChatMessageService.find({ chatId: chat._id })
    //             .populate('sender', 'name profileImage')
    //             .lean();

    //         await ChatMessageService.updateMany({
    //             chatId: chat._id,
    //             read: false,
    //             sender: { $ne: data.sender }
    //         }, { $set: { read: true } });

    //         acknowledgement(messages);
    //     } catch (error) {
    //         console.error(error);
    //         acknowledgement({ error: "Failed to fetch messages." });
    //     }
    // });
};
