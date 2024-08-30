const express = require('express');
const router = express.Router();
const { authenticateAdmin, authenticate } = require('../../middleware/authentication');
const subscriptionValidators = require('./validators/subscription');
const subscriptionController = require('./controllers/subscription');

const transactionValidator = require('../transaction/validators/walletTransaction');
const transactionController = require('../transaction/controllers/walletTransaction');

// upgrade by Admin
router.post('/subscription/cancel', authenticateAdmin, subscriptionController.cancelSubscriptionPlan);
router.post('/subscription/upgrade', authenticateAdmin, subscriptionValidators.upgradeSubscription, subscriptionController.upgradeSubscriptionPlan);

// Subscription Plan Management
router.post('/subscriptionPlans/add', authenticateAdmin, subscriptionValidators.add, subscriptionController.add);
router.post('/subscriptionPlans/list', authenticateAdmin, subscriptionValidators.list, subscriptionController.list);
router.put('/subscriptionPlans/:_id', authenticateAdmin, subscriptionValidators.update, subscriptionController.update);
router.get('/subscriptionPlans/:_id', authenticateAdmin, subscriptionValidators.detail, subscriptionController.detail);
router.delete('/subscriptionPlans/:_id', authenticateAdmin, subscriptionValidators.remove, subscriptionController.remove);
router.post('/subscriptionPlans/generateLink/:orderId', authenticate, subscriptionValidators.generatePaymentLink, subscriptionController.generatePaymentLink);

//stripe webhook
router.post('/transactions/webhook', webhook);
router.post('/transactions/list', authenticate, transactionValidator.list, transactionController.transactionList);

module.exports = router;