module.exports = function (http, app) {
    //{ pingInterval: 2000, pingTimeout: 10000 }
    var io = require('socket.io')(http);
    // const redisAdapter = require('socket.io-redis');
    // io.adapter(redisAdapter({ host: 'localhost', port: 6379 }));
    // app.set('socketio', io);

    //const User = require('../models/userTable');
    //const ChatHistory = require('../models/chatHistory');

    //all socket listent request
    io.on('connection', function (socket) {

        require('./buyerSocket')(socket);
        require('./sellerSocket')(socket);
        require('./ChatSocket')(socket);
        // require('./restaurantSocket')(socket);
        // require('./storeSocket')(socket);
        // require('./sendTripRequestSocket')(socket);

        socket.on('disconnect', function (reason) {
            console.log("Reason Disconnect type", socket.type, socket.userId);
            console.log("Reason Disconnect", reason);
        });
    });
}
