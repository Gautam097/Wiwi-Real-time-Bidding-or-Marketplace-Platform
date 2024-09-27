const express = require('express');
const router = express.Router();
const { authenticate } = require('../../middleware/authentication')

const chatValidators = require('./validators/chat');
const chatControllers = require('./controllers/chat');

router.post('/list', authenticate, chatValidators.list, chatControllers.chatList);

router.post('/messages', authenticate, chatValidators.messageList, chatControllers.chatMessagesList);

module.exports = router;