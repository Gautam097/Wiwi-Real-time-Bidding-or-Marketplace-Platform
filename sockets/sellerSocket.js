const userService = require('../modules/users/services/user');

module.exports = function (socket) {

   // console.log("Socket ", socket)

    // socket.on("onListenMessage", () => {
    //     console.log("Listening..");
    //     socket.emit("message", "Okk")
    // })

    socket.on('sellerSocket', async (data) => {
        console.log("========connection of SellerSocket=========", data);
        try {
            socket.type = "seller";
            socket.userId = data.sellerId;
            if (data.sellerId) {
                socket.join(data.sellerId.toString());
                console.log("Seller socket Joined ::::", data.sellerId);

            }
            socket.emit('ack',data);
        } catch (error) {
            socket.emit('ack',data);
        }
    });

    socket.on("joinChatRoomSeller", async (data, acknowledgement) => {
        try {
            console.log("joinChatRoomSeller---------", data);
            if (data.sellerId) {
                await userService.findAndUpdate({ _id: data.sellerId }, { $set: { socketStatus: "yes" } });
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
                await userService.findAndUpdate({ _id: data.sellerId }, { $set: { socketStatus: 'no' } });
            }
            acknowledgement({ success: true, data: data });
        } catch (error) {
            console.log("error--------", error);
            acknowledgement({ success: false, data: data });
        }
    });
};
