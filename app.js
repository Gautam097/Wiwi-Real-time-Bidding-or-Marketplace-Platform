//globalDeclaration
require("./utils/globals");
const express = require('express');
const helmet = require('helmet');
const { xss } = require('express-xss-sanitizer');
const mongoSanitize = require('express-mongo-sanitize');
const compression = require('compression');
const bodyParser = require('body-parser');
const i18n = require('./i18n');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');
const setup = require('./envSetup');
const http = require('http');

if (process.env.NODE_ENV == "production") {
    console.log("environment", "prod")
    setup.loadEnvFromFile("./config/env.prod.json");
}
else {
    console.log("environment", "dev")
    setup.loadEnvFromFile("./config/env.dev.json");
}
global.env = process.env;
require("./config/db")();
const app = express();
app.use(express.static(path.resolve(__dirname, "./public")));
// set security HTTP headers
app.use(helmet());

// parse json request body
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json({ limit: '150mb' }));
// sanitize request data
app.use(xss());
app.use(mongoSanitize());
// gzip compression
app.use(compression());

// enable cors
app.use(cors());

// Use Morgan for request logging
app.use(morgan('dev'));
app.use(i18n);

// app.js
require('./sockets/socket')(http, app);

// Load your routes
require('./routes')(app);

module.exports = app;