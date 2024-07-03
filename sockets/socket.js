// const socketIo = require('socket.io');
// const redisAdapter = require('socket.io-redis');

// module.exports = function initializeSocket(server) {
//     console.log("socket called");
//     const io = socketIo(server);
//     io.adapter(redisAdapter({ host: 'localhost', port: 6379 }));

//     io.on('connection', (socket) => {
//         console.log('socket connected', socket.id);
//         require('./buyerSocket')(socket);
//         require('./sellerSocket')(socket);
//         require('./chatSocket')(socket);
        
//         socket.on('disconnect', async (reason) => {
//             console.log("Reason Disconnect type", socket.userId);
//             console.log("Reason Disconnect", reason);
//         });
//     });

//     return io;
// };


module.exports = function (http, app) {
    //{ pingInterval: 2000, pingTimeout: 10000 }
    var io = require('socket.io')(http);
    const redisAdapter = require('socket.io-redis');
    io.adapter(redisAdapter({ host: 'localhost', port: 6379 }));
    app.set('socketio', io);

    //const User = require('../models/userTable');
    //const ChatHistory = require('../models/chatHistory');

    //all socket listent request
    io.on('connection', function (socket) {

        console.log('socket connected', socket.id);

        // Set default values for type and userId
        socket.type = null;
        socket.userId = null;

        require('./buyerSocket')(socket);
        require('./sellerSocket')(socket);
        require('./chatSocket')(socket);

        socket.on('disconnect', function (reason) {
            console.log("Reason Disconnect type", socket.type, socket.userId);
            console.log("Reason Disconnect", reason);
        });
    });
}
