const socketIo = require('socket.io');

module.exports = function (http, app) {
    try {
        console.log("--------socket ---------")
        var io = require('socket.io')(http);
        // const redisAdapter = require('socket.io-redis');
        // io.adapter(redisAdapter({ host: 'localhost', port: 6379 }));
        app.set('socketio', io);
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
    } catch (error) {
        console.log("error--------",error)
        
    }
 
};
