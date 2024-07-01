const express = require('express');
const router = express.Router();
const { authenticate } = require('../../middleware/authentication');

const notificationValidators = require('./validators/notification');
const notificationControllers = require('./controllers/notification');

router.get('/list', notificationValidators.list, notificationControllers.list);

module.exports = router;