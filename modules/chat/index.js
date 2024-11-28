const express = require('express');
const router = express.Router();
const { authenticate } = require('../../middleware/authentication')

const chatValidators = require('./validators/chat');
const chatControllers = require('./controllers/chat');

// this is the function which I am showing user in screen like all user that previous chat
router.post('/list', authenticate, chatValidators.list, chatControllers.chatList);

// this is route for messages that I have to show in between two user
router.post('/messages', authenticate, chatValidators.messageList, chatControllers.chatMessagesList);

module.exports = router;