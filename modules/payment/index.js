const express = require('express');
const router = express.Router();

const { authenticateBuyer, authenticate, authenticateAdmin } = require('../../middleware/authentication');

const paypalValidators = require('./validators/paypal');
const paypalController = require('./controllers/paypal');

const walletTransactionValidators = require('./validators/walletTransaction');
const walletTransactionControllers = require('./controllers/walletTransaction');

router.post('/create-payment', authenticate, paypalValidators.createPaymentValidate, paypalController.createPayment);
router.post('/capture-payment', authenticate, paypalValidators.capturePaymentValidate, paypalController.capturePayment);

router.post('/withdraw', authenticate, walletTransactionValidators.withDrawRequest, walletTransactionControllers.createWithdrawalRequest);

router.put('/update-withdraw/:_id', authenticateAdmin, walletTransactionValidators.updateWalletWithDraw, walletTransactionControllers.updateWithDrawalRequest);

router.post('/list', authenticate, walletTransactionValidators.list, walletTransactionControllers.list);

router.get('/detail/:_id', authenticateAdmin, walletTransactionValidators.detail, walletTransactionControllers.detail);

// I have to create a list of transaction history of specific user that is login as buyer or seller in app
router.post('/personnel-transaction-list', authenticate, walletTransactionControllers.personnelTransactionList);

module.exports = router;