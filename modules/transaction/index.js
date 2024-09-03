const express = require('express');
const router = express.Router();
const { authenticate, authenticateAdmin, authenticateBuyer } = require('../../middleware/authentication');

const transactionValidators = require('./validators/transaction');
const transactionControllers = require('./controllers/transaction');

router.post('/list', authenticate, transactionValidators.list, transactionControllers.list);
router.get('/detail/:_id', authenticateAdmin, transactionValidators.detail, transactionControllers.detail);
// I have to create a list of transaction history of specific user that is login as buyer or seller in app
router.post('/personnel-transaction-list', authenticate, transactionControllers.personnelTransactionList);

router.post('/generateLink/:orderId', authenticateBuyer, transactionValidators.proceedCheckout, transactionControllers.proceedToCheckout);

module.exports = router;