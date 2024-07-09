const express = require('express');
const router = express.Router();
const { authenticate, authenticateAdmin } = require('../../middleware/authentication');

const settingValidators = require('./validators/setting');
const settingController = require('./controllers/setting');

// for multiple file uploading routes
router.post('/uploadFile', authenticate, settingController.uploadFiles);

// update the paypal key
router.post('/update-payment-settings', authenticateAdmin, settingValidators.updateSettings, settingController.updatePaymentSettings);

router.post('/admin-settings', authenticateAdmin, settingValidators.updateSettings, settingController.updateAdminSettings);

router.post('/notification-settings', authenticateAdmin, settingValidators.updateSettings, settingController.updateNotificationSettings);

router.post('/socialMedia-settings', authenticateAdmin, settingValidators.updateSettings, settingController.updateSocialMediaSettings);

// General setting management
router.get('/view', authenticate, settingController.viewDetail);

module.exports = router;