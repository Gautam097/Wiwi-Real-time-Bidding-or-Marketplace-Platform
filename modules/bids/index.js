const express = require('express');
const router = express.Router();
const { authenticate, authenticateAdmin } = require('../../middleware/authentication')

const bidsValidators = require('./validators/bids');
const bidsControllers = require('./controllers/bids');

router.post('/list', bidsValidators.list, bidsControllers.list);
router.get('/detail/:_id', authenticate, bidsValidators.detail, bidsControllers.detail);
router.post('/seller-product-detail/:_id', authenticateAdmin, bidsValidators.productDetails, bidsControllers.sellerBidsDetails);
// All Bids functionality are Present in socket due to real Time showing Bids

module.exports = router;