const userService = require('../modules/users/services/user');
const ObjectId = require('objectid')

module.exports = function (socket) {

    socket.on('buyerSocket', async (data, acknowledgement) => {
        // console.log("========connection of BuyerSocket=========", data);
        try {
            socket.type = "buyer";
            socket.userId = data.buyerId;
            let updatedUserData = {};
            if (data.buyerId) {
                socket.join(data.buyerId.toString());
                console.log("Buyer socket joined ::::", data.buyerId);
                // Update user model with three fields
                const user = await userService.findAndUpdate(
                    { _id: ObjectId(data.buyerId) },
                    {
                        $set: {
                            socketId: socket.id,
                            socketConnectedAt: Date.now(),
                            socketStatus: "yes"
                        }
                    }
                );
                console.log("user::::", user);
                // Only set updatedUserData if user update was successful
                if (user) {
                    updatedUserData = {
                        socketId: user.socketId,
                        socketConnectedAt: user.socketConnectedAt,
                        socketStatus: user.socketStatus
                    };
                } else {
                    acknowledgement({ success: false, data: {} });
                    throw new Error('User update failed');
                }
            }

            acknowledgement({ success: true, data: updatedUserData });
        } catch (err) {
            console.error("Error in buyerSocket:", err);
            acknowledgement({ success: false, error: err.message });
        }
    });


    socket.on("joinChatRoomBuyer", async (data, acknowledgement) => {
        try {
            console.log("joinChatRoomUser---------", data);
            if (data.buyerId) {
                await userService.findAndUpdate({ _id: data.buyerId }, {
                    $set: {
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

    socket.on("leaveChatRoomBuyer", async (data, acknowledgement) => {
        console.log("leaveChatRoomUser--------", data);
        try {
            if (data.userId) {
                await userService.findAndUpdate({ _id: data.userId }, {
                    $set: {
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
