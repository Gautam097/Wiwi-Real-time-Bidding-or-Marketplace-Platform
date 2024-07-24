const express = require('express');
const router = express.Router();
const { authenticateAdmin, authenticate, authenticateBuyer } = require('../../middleware/authentication');

const adminValidators = require('./validators/admin');
const adminController = require('./controllers/admin');

const helpAndSupportValidators = require('./validators/helpSupport');
const helpAndSupportControllers = require('./controllers/helpSupport');

const faqValidators = require('./validators/faq');
const faqController = require('./controllers/faq');

const contenPageValidators = require('./validators/contentPage');
const contentPageController = require('./controllers/contentPage');

const earningValidators = require('./validators/earning');
const earningController = require('./controllers/earning');

//admin
router.post('/list', authenticateAdmin, adminValidators.list, adminController.list);
router.post('/add', adminValidators.addAdmin, adminController.register);
router.put('/edit/:_id', authenticateAdmin, adminValidators.editAdmin, adminController.edit);
router.post('/login', adminValidators.login, adminController.login);
router.post('/logout', authenticateAdmin, adminController.logout);
router.delete('/delete/:_id', authenticateAdmin, adminController.deleteUserAccount);
router.put('/changePassword/:_id', authenticateAdmin, adminValidators.changePassword, adminController.changePassword);

// Help And Support

router.post('/support/list', helpAndSupportValidators.list, helpAndSupportControllers.list);
router.post('/support/add', authenticateAdmin, helpAndSupportValidators.add, helpAndSupportControllers.add);
router.put('/support/update/:_id', authenticateAdmin, helpAndSupportValidators.update, helpAndSupportControllers.update);
router.delete('/support/remove/:_id', authenticateAdmin, helpAndSupportValidators.remove, helpAndSupportControllers.remove);
router.get('/support/detail/:_id', authenticateAdmin, helpAndSupportValidators.detail, helpAndSupportControllers.detail);

// content Pages

router.post('/pages/add', authenticateAdmin, contenPageValidators.add, contentPageController.add);
router.post('/pages/list', authenticate, contenPageValidators.list, contentPageController.list);
router.put('/pages/:_id', authenticateAdmin, contenPageValidators.update, contentPageController.update);
router.get('/pages/:_id', authenticate, contenPageValidators.detail, contentPageController.detail);
router.delete('/pages/:_id', authenticateAdmin, contenPageValidators.remove, contentPageController.remove);
router.get('/pages/byname/:name', contenPageValidators.getPageByName, contentPageController.getPageByName);

// FAQS

router.post('/faq/add', authenticateAdmin, faqValidators.add, faqController.add);
router.post('/faq/list', authenticate, faqValidators.list, faqController.list);
router.put('/faq/:_id', authenticateAdmin, faqValidators.update, faqController.update);
router.get('/faq/:_id', authenticate, faqValidators.detail, faqController.detail);
router.delete('/faq/:_id', authenticateAdmin, faqValidators.remove, faqController.remove);

//Dashboard
router.post('/dashboard/user', authenticateAdmin, adminController.dashboardCount);

router.post('/earning/list', authenticateAdmin, earningValidators.list, earningController.list);

module.exports = router;