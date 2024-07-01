const userService = require('../modules/users/services/user');
const ObjectId = require('objectid');
const ChatService = require('../modules/chat/services/chat');
const ChatMessageService = require('../modules/chat/services/chatMessage');
const OrderService = require('../modules/order/services/order');

module.exports = function (socket) {

    socket.on('connectSellerSocket', async (data, ack) => {
        console.log("========connectSellerSocket=========", data)
        try {
            socket.type = "seller";
            socket.userId = data.sellerId;

            if (data.sellerId) {
                socket.join(data.sellerId.toString());
                console.log("Seller socket ", data.sellerId + ' Joined!!');

                let getSellerCurrentOrderAndStatus = await userService.findOne(data.sellerId, 'currentOrderId userLocation onlineStatus');

                if (["pickupInroute", "pickupArrived", "destinationInroute"].includes(getSellerCurrentOrderAndStatus.onlineStatus)) {
                    if (getSellerCurrentOrderAndStatus.currentOrderId) {
                        let updateOrder = await OrderService.findOne(ObjectId(getSellerCurrentOrderAndStatus.currentOrderId));
                        if (updateOrder && !["completed", "archived", "cancelled", "rejected"].includes(updateOrder.orderStatus)) {
                            let orderResponseData = {
                                success: true,
                                onlineStatus: getSellerCurrentOrderAndStatus.onlineStatus,
                                orderId: updateOrder._id,
                            };
                            console.log("orderResponseData:=>", orderResponseData);
                            ack(orderResponseData);
                        } else {
                            let updateStatus = await userService.updateById({ _id: ObjectId(data.sellerId) }, { onlineStatus: "online" }, { new: true });
                            let orderResponseData = {
                                success: true,
                                orderId: null,
                                onlineStatus: updateStatus.onlineStatus
                            };
                            console.log("orderResponseData:", orderResponseData);
                            ack(orderResponseData);
                        }
                    } else {
                        let updateStatus = await userService.updateById({ _id: ObjectId(data.sellerId) }, { onlineStatus: "online" }, { new: true });
                        let orderResponseData = {
                            success: true,
                            orderId: null,
                            onlineStatus: updateStatus.onlineStatus
                        };
                        ack(orderResponseData);
                    }
                } else {
                    let orderResponseData = {
                        success: true,
                        orderId: null,
                        onlineStatus: getSellerCurrentOrderAndStatus.onlineStatus
                    };
                    ack(orderResponseData);
                }
            }
        } catch (error) {
            let orderResponseData = {
                success: false,
                orderId: null,
                onlineStatus: "UNKNOWN"
            };
            ack(orderResponseData);
            console.log("connectSellerSocket err", error);
        }
    });

    socket.on("joinChatRoomSeller", async (data, acknowledgement) => {
        try {
            console.log("joinChatRoomSeller---------", data);
            if (data.sellerId) {
                await userService.updateById(data.sellerId, {
                    $set: {
                        socketStatus: "yes",
                    }
                }, {
                    new: true
                });
            }
            acknowledgement({ success: true, data: data });
        } catch (error) {
            acknowledgement({ success: false, data: data });
        }
    });

    socket.on("leaveChatRoomSeller", async (data, acknowledgement) => {
        console.log("leaveChatRoomSeller--------", data);
        try {
            if (data.sellerId) {
                await userService.updateById({
                    _id: ObjectId(data.sellerId)
                }, {
                    $set: {
                        socketStatus: 'no',
                    }
                }, {
                    new: true
                });
            }
            acknowledgement({ success: true, data: data });
        } catch (error) {
            console.log("errooo------", error);
            acknowledgement({ success: false, data: data });
        }
    });

    // we can add more socket if required ==================>>
}
