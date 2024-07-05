const express = require('express');
const router = express.Router();
const { authenticate } = require('../../middleware/authentication');
const validators = require('./validators/setting');
const settingController = require('./controllers/setting');

router.post('/uploadFile', authenticate, settingController.uploadFiles);

module.exports = router;