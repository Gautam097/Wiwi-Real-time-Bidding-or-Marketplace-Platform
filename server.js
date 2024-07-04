const logger = require('./config/logger');
const app = require('./app');
const http = require('http');
//const initializeSocket = require('./sockets/socket'); // Ensure this import is correct where socket.js file is 

//const httpServer = http.createServer(app);

let server = httpServer.listen(global.env.PORT, () => {
  logger.info({ apiModule: "server", apiHandler: "server.js" }, `Listening to port ${global.env.PORT}`);

  // Initialize socket after the server starts listening
  //initializeSocket(httpServer, app);
});
require('./socket/socket')(server, app);

// Exit handler
const exitHandler = () => {
  if (server) {
    server.close(() => {
      logger.info({ apiModule: "server", apiHandler: "server.js" }, 'Server closed');
      process.exit(1);
    });
  } else {
    process.exit(1);
  }
};

const unexpectedErrorHandler = (error) => {
  logger.error({ apiModule: "server", apiHandler: "server.js" }, error);
  exitHandler();
};

process.on('uncaughtException', unexpectedErrorHandler);
process.on('unhandledRejection', unexpectedErrorHandler);

process.on('SIGTERM', () => {
  logger.info({ apiModule: "server", apiHandler: "server.js" }, 'SIGTERM received');
  if (server) {
    server.close();
  }
});
