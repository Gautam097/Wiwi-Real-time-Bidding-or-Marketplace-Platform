const express = require('express');
const router = express.Router();
const { authenticate, authenticateAdmin, authenticateBuyer, authenticateSeller } = require('../../middleware/authentication');

const transactionValidators = require('./validators/transaction');
const transactionControllers = require('./controllers/transaction');

const withDrawalValidators = require('./validators/wallet');
const withDrawalControllers = require('./controllers/wallet');

router.post('/ownTransaction-list', authenticateBuyer, transactionValidators.transactionList, transactionControllers.buyerOwnTransactionList);
router.post('/generateLink/:orderId', authenticateBuyer, transactionValidators.proceedCheckout, transactionControllers.proceedToCheckout);
router.post('/generatePayLink/:bidId', authenticateBuyer, transactionValidators.UpdatedProceedCheckout, transactionControllers.updatedProceedToCheckout);
router.get('/detail/:_id', authenticate, transactionValidators.detail, transactionControllers.detail);
router.post('/payForOrders/webhook', transactionControllers.webhookForPay);

// wallet Related Routes || seller side wallet || Manage withDrawal Request
router.post('/create-withdraw', authenticateSeller, withDrawalValidators.withDrawRequest, withDrawalControllers.createWithdrawalRequest);
router.put('/update-withdraw/:_id', authenticateAdmin, withDrawalValidators.updateWithDrawRequest, withDrawalControllers.updateWithDrawalRequest);
router.post('/withdrawalList', authenticate, withDrawalValidators.list, withDrawalControllers.withDrawRequestList);
router.post('/sellerTransactionList', authenticateSeller, withDrawalValidators.sellerTransactionList, withDrawalControllers.sellerTransactionList);

router.post('/admin/sellerEarning', authenticateSeller, withDrawalValidators.sellerEarningValidate, withDrawalControllers.sellerEarningForAdmin);
router.post('/sellerEarning', authenticateSeller, withDrawalValidators.sellerEarningValidate, withDrawalControllers.sellerEarning);

module.exports = router;