const logger = require('./config/logger');
const app = require('./app');
const { setupSocket } = require('./sockets/messageSocket');

let server = app.listen(global.env.PORT, () => {
  logger.info({ apiModule: "server", apiHandler: "server.js" }, `Listening to port ${global.env.PORT}`);
  setupSocket(server, app);
});

// Now require and start the cron job
const { startCronJob } = require('./cronJob/sunnyMadharchod');
startCronJob();

// require('./sockets/socket')(server, app);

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
