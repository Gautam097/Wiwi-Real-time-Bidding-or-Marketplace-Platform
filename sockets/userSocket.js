const userService = require('../modules/users/services/user');

module.exports.userSocket = async (socket) => {
    socket.on('usersocket', async (data, acknowledgement) => {
        try {
            console.log("user socket data ------->", data);

            let user = await userService.findAndUpdate(
                { _id: data.userId },
                {
                    $set: {
                        socketId: socket.id,
                        socketConnectedAt: new Date(),
                        socketStatus: "yes"
                    }
                }
            );

            if (!user) {
                acknowledgement && acknowledgement({ success: false, message: "User not found or update failed" });
                return;
            }

            const userSocketData = {
                success: true,
                socketId: socket.id,
                userId: user._id
            };

            acknowledgement && acknowledgement(userSocketData);

        } catch (err) {
            console.error("Error in usersocket:", err);
            acknowledgement && acknowledgement({ success: false, message: "An error occurred", error: err.message });
        }
    });
};
