const express = require('express');
const router = express.Router();
const { authenticateAdmin, authenticateSeller, authenticateBuyer } = require('../../middleware/authentication');

const orderValidators = require('./validators/order');
const orderControllers = require('./controllers/order');

router.post('/updateOrderStatusBySeller/:_id', authenticateSeller, orderValidators.update, orderControllers.editStatusBySeller);
router.post('/updateOrderStatusByBuyer/:_id', authenticateBuyer, orderValidators.updateStatus, orderControllers.editStatusByBuyer);
router.post('/list', authenticateAdmin, orderValidators.list, orderControllers.list);
router.get('/details/:_id', authenticateAdmin, orderValidators.detail, orderControllers.detail);

// Here I have to make it cancel Order flow accordingly to figma (pending) :-
router.post('/cancelOrder/:_id', authenticateBuyer, orderValidators.cancelOrder, orderControllers.cancelOrders);

module.exports = router;