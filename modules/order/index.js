const express = require('express');
const router = express.Router();

const { authenticate, authenticateAdmin } = require('../../middleware/authentication');

const orderValidators = require('./validators/order');
const orderControllers = require('./controllers/order');

router.post('/listOrder', authenticateAdmin, orderValidators.list, orderControllers.list);

router.get('/order-details/:_id', authenticateAdmin, orderValidators.detail, orderControllers.detail);

module.exports = router;

