'use strict';
const mongoose = require("mongoose");
const logger = require('../logger');

// Connect to MongoDB
const connectMongoDB = async () => {
  try {
    await mongoose.connect(env.MONGODB_URL, {
      serverSelectionTimeoutMS: 5000,
    });
    logger.info({ apiModule: "db connection", apiHandler: "db.js" }, "Connected to MongoDB");
  }
  catch (error) {
    logger.info({ apiModule: "db connection", apiHandler: "db.js" }, { "Error connecting to MongoDB": error });
  }
};
module.exports = connectMongoDB;