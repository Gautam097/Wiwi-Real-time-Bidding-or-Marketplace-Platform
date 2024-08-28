const express = require('express');
const router = express.Router();

const { authenticateBuyer, authenticate, authenticateAdmin } = require('../../middleware/authentication');

const paypalValidators = require('./validators/paypal');
const paypalController = require('./controllers/paypal');

const walletTransactionValidators = require('./validators/walletTransaction');
const walletTransactionControllers = require('./controllers/walletTransaction');

const stripeTransactionController = require('./controllers/stripeTransaction');
const stripeTransactionValidator = require('./validators/stripeTransaction');

router.post('/create-payment', authenticate, paypalValidators.createPaymentValidate, paypalController.createPayment);
router.post('/capture-payment', authenticate, paypalValidators.capturePaymentValidate, paypalController.capturePayment);

router.post('/withdraw', authenticate, walletTransactionValidators.withDrawRequest, walletTransactionControllers.createWithdrawalRequest);

router.put('/update-withdraw/:_id', authenticateAdmin, walletTransactionValidators.updateWalletWithDraw, walletTransactionControllers.updateWithDrawalRequest);

router.post('/list', authenticate, walletTransactionValidators.list, walletTransactionControllers.list);

router.get('/detail/:_id', authenticateAdmin, walletTransactionValidators.detail, walletTransactionControllers.detail);

// I have to create a list of transaction history of specific user that is login as buyer or seller in app
router.post('/personnel-transaction-list', authenticate, walletTransactionControllers.personnelTransactionList);

// I have to create a api when buyer accepts any bids then he have to payment through his inbuilt wallet then updation its payment.

// firstly I have to check order or bid accepting price then we have to to check in buyer wallet whether
// its wallet contains such amount or not if not then invalid if yess then deduct amount update order status.

router.post('/payWithWallet/:_bidID', authenticateBuyer, walletTransactionValidators.payWithWalletValidate, walletTransactionControllers.payWithWallet);

//using stripe we can pay for any order 

router.post('/generateLink/:orderId', authenticateBuyer, stripeTransactionValidator.proceedCheckout,stripeTransactionController.proceedToCheckout);

router.post('/wiwi/webhook', stripeTransactionController.webhook);

router.post('/transactionList', authenticate, stripeTransactionValidator.transactionList , stripeTransactionController.paymentTransactionList);

module.exports = router;