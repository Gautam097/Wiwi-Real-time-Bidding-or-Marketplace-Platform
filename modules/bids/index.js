const express = require('express');
const router = express.Router();
const { authenticate, authenticateSeller, authenticateBuyer, authenticateAdmin } = require('../../middleware/authentication')

const bidsValidators = require('./validators/bids');
const bidsControllers = require('./controllers/bids');

router.post('/list', bidsValidators.list, bidsControllers.list);
router.get('/detail/:_id', authenticate, bidsValidators.detail, bidsControllers.detail);

router.post('/place-bid', authenticateSeller, bidsValidators.sellerPlaceValidate, bidsControllers.sellerPlaceBids);
router.post('/cancel-bid', authenticateSeller, bidsValidators.sellerCancelValidate, bidsControllers.sellerCancelBid);

router.post('/accept-bid/:_id', authenticateBuyer, bidsValidators.buyerAcceptValidate, bidsControllers.buyerAcceptBids);
router.post('/reject-bid/:_id', authenticateBuyer, bidsValidators.BuyersRejectValidate, bidsControllers.buyerRejectBids);

router.post('/seller-product-detail/:_id', authenticateAdmin, bidsValidators.productDetails, bidsControllers.sellerBidsDetails);

module.exports = router;