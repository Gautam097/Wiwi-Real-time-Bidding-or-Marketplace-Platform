const express = require('express');
const router = express.Router();
const { authenticateAdmin, authenticate, authenticateSeller } = require('../../middleware/authentication');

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

const withDrawalValidators = require('./validators/withdrawalRequest');
const withDrawalControllers = require('./controllers/withdrawalRequest');

const subscriptionValidators = require('./validators/subscriptionPlan');
const subscriptionControllers = require('./controllers/subscriptionPlan');

const subscriptionTransactionValidators = require('./validators/subscriptionTransaction');
const subscriptionTransactionControllers = require('./controllers/subscriptionTransaction');

const onboardingValidators = require('../admin/validators/onboardingPage');
const onboardingControllers = require('../admin/controllers/onboardingPage');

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
router.get('/landingpage', landingPageValidators.detail, landingPageControllers.detail);
router.delete('/landing', authenticateAdmin, landingPageValidators.remove, landingPageControllers.remove);
router.get('/landing/byname/:name', landingPageValidators.getPageByName, landingPageControllers.getPageByName);

// Language Management
router.post('/language/add', authenticateAdmin, languageValidators.add, languageController.add);
router.post('/language/list', languageValidators.list, languageController.list);
router.put('/language/:_id', authenticateAdmin, languageValidators.update, languageController.update);
router.get('/language/details/:_id', authenticate, languageValidators.detail, languageController.getById);
router.delete('/language/:_id', authenticateAdmin, languageValidators.remove, languageController.remove);
router.get('/language/codes', authenticate, languageController.getLanguagesCode);

// Manage withDrawal Request
router.post('/create-withdraw', authenticateSeller, withDrawalValidators.withDrawRequest, withDrawalControllers.createWithdrawalRequest);
router.put('/update-withdraw/:_id', authenticateAdmin, withDrawalValidators.updateWithDrawRequest, withDrawalControllers.updateWithDrawalRequest);
router.post('/withdrawalList', authenticateAdmin, withDrawalValidators.list, withDrawalControllers.withDrawRequestList);

// upgrade by Admin
router.post('/subscription/cancel', authenticateSeller, subscriptionControllers.cancelSubscriptionPlan);
router.post('/subscription/upgrade', authenticateSeller, subscriptionValidators.upgradeSubscription, subscriptionControllers.upgradeSubscriptionPlan);

// Subscription Plan Management
router.post('/subscriptionPlans/add', authenticateAdmin, subscriptionValidators.add, subscriptionControllers.add);
router.post('/subscriptionPlans/list', authenticate, subscriptionValidators.list, subscriptionControllers.list);
router.put('/subscriptionPlans/:_id', authenticateAdmin, subscriptionValidators.update, subscriptionControllers.update);
router.get('/subscriptionPlans/:_id', authenticate, subscriptionValidators.detail, subscriptionControllers.detail);
router.delete('/subscriptionPlans/:_id', authenticateAdmin, subscriptionValidators.remove, subscriptionControllers.remove);
router.post('/subscriptionPlans/generateLink', authenticateSeller, subscriptionValidators.generatePaymentLink, subscriptionControllers.generatePaymentLink);

// Transaction Management ||  Stripe Transaction webHook
router.post('/subscription/webhook', subscriptionTransactionControllers.subscriptionWebhook);
router.post('/subscription/list', authenticate, subscriptionTransactionValidators.transactionListValidator, subscriptionTransactionControllers.transactionList);

// Landing Page MailChimp Api for Subscribed User
router.post("/landing/updatelist", landingPageControllers.updateMailChimpListId);
router.post("/landing/subscribe", landingPageValidators.subscribeUser, landingPageControllers.subscribeUser);

// Onboarding pages Api
router.post('/onboarding/add', authenticateAdmin, onboardingValidators.add, onboardingControllers.addOnboarding);
router.post('/onboarding/list', onboardingValidators.list, onboardingControllers.list);
router.put('/onboarding/edit/:_id', authenticateAdmin, onboardingValidators.update, onboardingControllers.updateOnboarding);
router.delete('/onboarding/delete/:_id', authenticateAdmin, onboardingValidators.remove, onboardingControllers.removeOnboarding);
router.delete('/onboarding/remove/:_id', authenticateAdmin, onboardingValidators.onboardingDelete, onboardingControllers.onboardingDelete);
router.get('/onboarding/details/:_id', authenticate, onboardingValidators.detail, onboardingControllers.detailsOnboarding);

module.exports = router;