const express = require('express');
const router = express.Router();

const { authenticateBuyer, authenticate } = require('../../middleware/authentication');

const cardValidators = require('./validators/card');
const cardController = require('./controllers/card');

const paypalValidators = require('./validators/paypal');
const paypalController = require('./controllers/paypal');


router.post('/addCard', authenticate, cardValidators.addCards, cardController.addCard);

router.post('/create-payment', authenticate, paypalValidators.createPaymentValidate, paypalController.createPayment);
router.post('/capture-payment', authenticate, paypalValidators.capturePaymentValidate, paypalController.capturePayment);

module.exports = router;