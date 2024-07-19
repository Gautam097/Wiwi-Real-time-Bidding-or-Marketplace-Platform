const express = require('express');
const router = express.Router();
const { authenticate, authenticateAdmin } = require('../../middleware/authentication');

const settingValidators = require('./validators/setting');
const settingController = require('./controllers/setting');

router.post('/uploadFile', authenticate, settingController.uploadFiles);

router.post('/update-payment-settings', authenticateAdmin, settingValidators.updateSettings, settingController.updatePaymentSettings);

router.post('/update-app-settings', authenticateAdmin, settingValidators.updateSettings, settingController.updateAdminSettings);

router.get('/view', authenticate, settingController.viewDetail);

module.exports = router;