const express = require('express');
const router = express.Router();
const { authenticateAdmin, authenticate } = require('../../middleware/authentication');

const adminValidators = require('./validators/admin');
const adminController = require('./controllers/admin');

const faqValidators = require('./validators/faq');
const faqController = require('./controllers/faq');

const contenPageValidators = require('./validators/contentPage');
const contentPageController = require('./controllers/contentPage');

const landingPageValidators = require('./validators/landingPage');
const landingPageControllers = require('./controllers/landingPage');

const languageValidators = require('./validators/language');
const languageController = require('./controllers/language');

//admin
router.post('/list', authenticateAdmin, adminValidators.list, adminController.list);
router.post('/add', adminValidators.addAdmin, adminController.register);
router.put('/edit/:_id', authenticateAdmin, adminValidators.editAdmin, adminController.edit);
router.post('/login', adminValidators.login, adminController.login);
router.post('/logout', authenticateAdmin, adminController.logout);
router.delete('/delete/:_id', authenticateAdmin, adminController.deleteUserAccount);
router.put('/changePassword/:_id', authenticateAdmin, adminValidators.changePassword, adminController.changePassword);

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

// Landing Pages Management
router.post('/landing/add', authenticateAdmin, landingPageValidators.add, landingPageControllers.add);
router.post('/updateLandingPage', authenticateAdmin, landingPageValidators.update, landingPageControllers.update);
router.get('/landingpage', authenticate, landingPageValidators.detail, landingPageControllers.detail);
router.delete('/landing', authenticateAdmin, landingPageValidators.remove, landingPageControllers.remove);
router.get('/landing/byname/:name', landingPageValidators.getPageByName, landingPageControllers.getPageByName);

// Language Management
router.post('/language/add', authenticateAdmin, languageValidators.add, languageController.add);
router.post('/language/list', languageValidators.list, languageController.list);
router.put('/language/:_id', authenticateAdmin, languageValidators.update, languageController.update);
router.get('/language/details/:_id', authenticate, languageValidators.detail, languageController.getById);
router.delete('/language/:_id', authenticateAdmin, languageValidators.remove, languageController.remove);
router.get('/language/codes', authenticate, languageController.getLanguagesCode);

module.exports = router;