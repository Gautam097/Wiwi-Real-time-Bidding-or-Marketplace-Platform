const userService = require('../modules/users/services/user');
const ObjectId = require('objectid');
const ChatService = require('../modules/chat/services/chat');
const ChatMessageService = require('../modules/chat/services/chatMessage');
const OrderService = require('../modules/order/services/order');

module.exports = function (socket) {

    socket.on('customersocket', async (data, acknowledgement) => {
        socket.type = "customer";
        socket.userId = data.customerId;
        data.currentOrderId = null;
        try {
            if (data.customerId) {
                socket.join(data.customerId.toString());

                console.log("customer socket join", data.customerId);

                let getDriverCurrentOrder = await userService.findOne(data.customerId, 'currentOrderId onlineStatus');

                if (getDriverCurrentOrder.currentOrderId != null) {
                    let getOrder = await Order.findById(getDriverCurrentOrder.currentOrderId, 'orderStatus isScheduleProcess');
                    if (["confirmed", "inroute"].includes(getOrder.orderStatus) && getOrder.isScheduleProcess) {
                        data.currentOrderId = getDriverCurrentOrder.currentOrderId;
                    }
                }
            }
            acknowledgement(data);
        }
        catch (err) {
            acknowledgement(data);
        }
    });

    socket.on("joinChatRoomUser", async (data, acknowledgement) => {
        try {
            console.log("joinChatRoomUser---------", data);

            if (data.userId != null && data.userId != "") {
                await userService.findAndUpdate(data.userId, {
                    $set: { socketStatus: "yes" }
                });
            }
            acknowledgement({ success: true, data: data });
        } catch (error) {
            acknowledgement({ success: false, data: data });
        }
    });

    socket.on("leaveChatRoomUser", async (data, acknowledgement) => {
        console.log("leaveChatRoomUser--------", data);
        try {
            if (data.userId != null && data.userId != "") {
                await userService.findAndUpdate({
                    _id: ObjectId(data.userId)
                }, {
                    $set: { socketStatus: "no" }
                });
            }
            acknowledgement({ success: true, data: data });
        } catch (error) {
            console.log("error--------", error);
            acknowledgement({ success: false, data: data });
        }
    });

    socket.on("sendMessage", async (data, acknowledgement) => {
        try {
            console.log("sendMessage-------", data);

            if (!data.sender || !data.receiver || !data.message) {
                return acknowledgement({ error: "Please fill all required fields" });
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

            const newMessage = await ChatMessageService.createOne({
                chatId: chat._id,
                sender: data.sender,
                message: data.message,
                type: 'text'
            });

            chat.lastMessage = data.message;

            await ChatService.findAndUpdate({
                $or: [
                    { buyer: data.sender, seller: data.receiver, product: data.product },
                    { buyer: data.receiver, seller: data.sender, product: data.product }
                ]
            },{$set: data})

            io.to(data.receiver.toString()).emit("getMessage", newMessage);

            acknowledgement(newMessage);

        } catch (error) {
            console.error(error);
            acknowledgement({ error: "Failed to send message." });
        }
    });

    socket.on("messagesList", async (data, acknowledgement) => {
        try {
            console.log("messagesList---------", data);

            if (!data.sender || !data.receiver) {
                return acknowledgement({ error: "Please fill all required fields" });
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

            const messages = await ChatMessageService.findOne({ chatId: chat._id })
                .populate('sender', 'name profileImage')
                .populate('receiver', 'name profileImage')
                .lean();

            await ChatMessageService.updateMany({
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
}
