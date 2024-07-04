module.exports = function (http, app) {
    console.log('=============socket ===========');
    //{ pingInterval: 2000, pingTimeout: 10000 }
    var io = require('socket.io')(http);
    // const io = require('socket.io')(http, {
    //     pingInterval: 60000,
    //     pingTimeout: 60000,
    //     cors: {
    //         origin: "*",
    //         methods: ["GET", "POST", "OPTIONS"]
    //     }
    // });

    const redisAdapter = require('socket.io-redis');
    io.adapter(redisAdapter({ host: 'localhost', port: 6379 }));
    app.set('socketio', io);

    //const User = require('../models/userTable');
    //const ChatHistory = require('../models/chatHistory');

    //all socket listent request
    io.on('connection', function (socket) {

        console.log('socket connected', socket.id);

        require('./buyerSocket')(socket);
        require('./sellerSocket')(socket);
        require('./chatSocket')(socket);

        socket.on('disconnect', function (reason) {
            console.log("Reason Disconnect type", socket.type, socket.userId);
            console.log("Reason Disconnect", reason);
        });
    });
}
