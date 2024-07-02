const express = require('express');
const router = express.Router();
const { authenticateAdmin, authenticate } = require('../../middleware/authentication');
const validators = require('./validators/setting');
const settingController = require('./controllers/setting');

// router.get('/view',authenticate, settingController.viewDetail);

router.put('/update/:_id',authenticateAdmin, validators.updateSettings, settingController.edit);

router.post('/uploadFile',authenticate, settingController.uploadFiles);

module.exports = router;