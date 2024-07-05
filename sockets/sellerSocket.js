const userService = require('../modules/users/services/user');

module.exports = function (socket) {

    // console.log("Socket ", socket)

    // socket.on("onListenMessage", () => {
    //     console.log("Listening..");
    //     socket.emit("message", "Okk")
    // })

    socket.on('sellerSocket', async (data, acknowledgement) => {

        try {
            socket.type = "seller";
            socket.userId = data.sellerId;
            let sellerData = {};

            if (data.sellerId) {
                socket.join(data.sellerId.toString());
                console.log("Seller socket Joined ::::", data.sellerId);

                let user = await userService.findAndUpdate({ _id: data.sellerId },
                    {
                        $set:
                        {
                            socketId: socket.id,
                            socketConnectedAt: Date.now(),
                            socketStatus: "yes"
                        }
                    });

                if (user) {
                    sellerData = {
                        socketId: user.socketId,
                        socketConnectedAt: user.socketConnectedAt,
                        socketStatus: user.socketStatus
                    }
                }
                else {
                    throw new Error('User update failed');
                }

            }
            acknowledgement({ success: true, data: sellerData });
        } catch (error) {
            console.error("Error in sellerSocket:", error);
            acknowledgement({ success: false, error: error.message });
        }
    });

    socket.on("joinChatRoomSeller", async (data, acknowledgement) => {
        try {
            // console.log("joinChatRoomSeller---------", data);
            if (data.sellerId) {
                await userService.findAndUpdate({ _id: data.sellerId }, {
                    $set:
                    {
                        socketId: socket.id,
                        socketConnectedAt: Date.now(),
                        socketStatus: "yes"
                    }
                });
            }
            acknowledgement({ success: true, data: data });
        } catch (error) {
            acknowledgement({ success: false, data: data });
        }
    });

    socket.on("leaveChatRoomSeller", async (data, acknowledgement) => {
        // console.log("leaveChatRoomSeller--------", data);
        try {
            if (data.sellerId) {
                await userService.findAndUpdate({ _id: data.sellerId }, {
                    $set:
                    {
                        socketId: "",
                        socketConnectedAt: "",
                        socketStatus: "no"
                    }
                });
            }
            acknowledgement({ success: true, data: data });
        } catch (error) {
            console.log("error--------", error);
            acknowledgement({ success: false, data: data });
        }
    });
};
