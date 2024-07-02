const socketIo = require('socket.io');

module.exports = function (http, app) {
    const io = socketIo(http);

    io.on('connection', function (socket) {
        console.log("--------connection---------")

        require('./buyerSocket')(socket);
        require('./sellerSocket')(socket);
        require('./chatSocket')(socket);

        socket.on('disconnect', function (reason) {
            console.log("Reason Disconnect type", socket.type, socket.userId);
            console.log("Reason Disconnect", reason);
        });
    });
};
