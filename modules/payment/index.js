const express = require('express');
const router = express.Router();

const { authenticateBuyer, authenticate } = require('../../middleware/authentication');

const paypalValidators = require('./validators/paypal');
const paypalController = require('./controllers/paypal');

router.post('/create-payment', authenticate, paypalValidators.createPaymentValidate, paypalController.createPayment);
router.post('/capture-payment', authenticate, paypalValidators.capturePaymentValidate, paypalController.capturePayment);

router.post('/list', authenticate ,paypalValidators.list, paypalController.list);

module.exports = router;