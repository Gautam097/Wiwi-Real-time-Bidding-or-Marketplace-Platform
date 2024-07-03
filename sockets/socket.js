const socketIo = require('socket.io');
const redisAdapter = require('socket.io-redis');

module.exports = function initializeSocket(server) {
    console.log("socket called");
    const io = socketIo(server);
    io.adapter(redisAdapter({ host: 'localhost', port: 6379 }));

    io.on('connection', (socket) => {
        console.log('socket connected', socket.id);
        require('./buyerSocket')(socket);
        require('./sellerSocket')(socket);
        require('./chatSocket')(socket);
        
        socket.on('disconnect', async (reason) => {
            console.log("Reason Disconnect type", socket.type, socket.userId);
            console.log("Reason Disconnect", reason);
        });
    });

    return io;
};
