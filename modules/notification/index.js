const express = require('express');
const router = express.Router();

const notificationValidators = require('./validators/notification');
const notificationControllers = require('./controllers/notification');

router.post('/list', notificationValidators.list, notificationControllers.list);

module.exports = router;