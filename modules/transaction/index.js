const express = require('express');
const router = express.Router();
const { authenticate, authenticateAdmin, authenticateBuyer } = require('../../middleware/authentication');

const transactionValidators = require('./validators/transaction');
const transactionControllers = require('./controllers/transaction');

router.post('/ownTransaction-list', authenticate, transactionControllers.personnelTransactionList);
router.post('/generateLink/:orderId', authenticateBuyer, transactionValidators.proceedCheckout, transactionControllers.proceedToCheckout);
router.post('/list', authenticate, transactionValidators.transactionList, transactionControllers.transactionList);
router.get('/detail/:_id', authenticateAdmin, transactionValidators.detail, transactionControllers.detail);

module.exports = router;