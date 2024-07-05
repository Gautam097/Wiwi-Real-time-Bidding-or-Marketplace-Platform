const express = require('express');
const router = express.Router();
const { authenticate, authenticateSeller, authenticateBuyer } = require('../../middleware/authentication')

const bidsValidators = require('./validators/bids');
const bidsControllers = require('./controllers/bids');

router.post('/list', bidsValidators.list, bidsControllers.list);
router.get('/detail/:_id', authenticate, bidsValidators.detail, bidsControllers.detail);

router.post('/place-bid', authenticateSeller, bidsValidators.sellerPlaceValidate, bidsControllers.sellerPlaceBids);
router.post('/accept-bid/:_id', authenticateBuyer, bidsValidators.buyerAcceptValidate, bidsControllers.buyerAcceptBids);
router.post('/reject-bid/:_id', authenticateBuyer, bidsValidators.BuyersRejectValidate, bidsControllers.buyerRejectBids);

module.exports = router;