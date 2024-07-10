const express = require('express');
const router = express.Router();

const { authenticateBuyer, authenticate } = require('../../middleware/authentication');

const cardValidators = require('./validators/card');
const cardController = require('./controllers/card');

const paypalValidators = require('./validators/payment');
const paypalController = require('./controllers/paypal');


router.post('/addCard', authenticateBuyer, cardValidators.addCards, cardController.addCard);

router.post('/create-payment', paypalController.createPayment);
router.post('/capture-payment', paypalController.capturePayment);

module.exports = router;