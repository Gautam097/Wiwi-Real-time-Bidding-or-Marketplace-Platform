const express = require('express');
const router = express.Router();
const { authenticate, authenticateAdmin, authenticateBuyer } = require('../../middleware/authentication');

const transactionValidators = require('./validators/transaction');
const transactionControllers = require('./controllers/transaction');

router.post('/ownTransaction-list', authenticate, transactionValidators.transactionList, transactionControllers.personnelTransactionList);
router.post('/generateLink/:orderId', authenticateBuyer, transactionValidators.proceedCheckout, transactionControllers.proceedToCheckout);
router.get('/detail/:_id', authenticate, transactionValidators.detail, transactionControllers.detail);

// wallet Related Routes

module.exports = router;