const express = require('express');
const router = express.Router();
const { authenticate } = require('../../middleware/authentication');

const notificationValidators = require('./validators/notification');
const notificationControllers = require('./controllers/notification');

router.post('/list', authenticate, notificationValidators.list, notificationControllers.list);
router.put('/markAsRead/:_id', authenticate, notificationValidators.markAsRead, notificationControllers.markAsRead);
router.delete('/remove/:_id', authenticate, notificationValidators.deleteNotification, notificationControllers.deleteNotification);

module.exports = router;