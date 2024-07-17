const express = require('express');
const router = express.Router();

const { authenticate, authenticateAdmin } = require('../../middleware/authentication');

const orderValidators = require('./validators/order');
const orderControllers = require('./controllers/order');

router.post('/list', authenticateAdmin, orderValidators.list, orderControllers.list);

router.get('/details/:_id', authenticateAdmin, orderValidators.detail, orderControllers.detail);

module.exports = router;

