const express = require('express');
const router = express.Router();

const { authenticateBuyer, authenticate } = require('../../middleware/authentication');

const cardValidators = require('./validators/card');
const cardController = require('./controllers/card');

const paymentValidators = require('./validators/payment');
const paymentController = require('./controllers/payment');


router.post('/addCard', authenticateBuyer, cardValidators.addCards, cardController.addCard);

router.post('/create-payment', authenticate, paymentController.createPayment);
router.post('/capture-payment', authenticate, paymentController.capturePayment);

module.exports = router;