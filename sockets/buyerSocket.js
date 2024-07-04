const userService = require('../modules/users/services/user');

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
};
