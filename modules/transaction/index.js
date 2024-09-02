const express = require('express');
const router = express.Router();
const { authenticate, authenticateAdmin } = require('../../middleware/authentication');

const transactionValidators = require('./validators/transaction');
const transactionControllers = require('./controllers/transaction');

// router.post('/list', authenticate, transactionValidators.list, transactionControllers.list);
// router.get('/detail/:_id', authenticateAdmin, transactionValidators.detail, transactionControllers.detail);
// // I have to create a list of transaction history of specific user that is login as buyer or seller in app
// router.post('/personnel-transaction-list', authenticate, transactionControllers.personnelTransactionList);

// Stripe Transaction webHook
// router.post('/transactions/webhook', webhook);
// router.post('/transactions/list', authenticate, transactionValidators.transactionListValidator, transactionControllers.transactionList);

module.exports = router;