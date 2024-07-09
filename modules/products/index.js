const express = require('express');
const router = express.Router();
const { authenticate, authenticateBuyer, authenticateAdmin } = require('../../middleware/authentication');

const productValidators = require('./validators/product');
const productControllers = require('./controllers/product');

router.post('/list', authenticate, productValidators.list, productControllers.list);
router.post('/add', authenticateBuyer, productValidators.add, productControllers.add);
router.put('/update/:_id', authenticateBuyer, productValidators.update, productControllers.update);
router.delete('/remove/:_id', authenticateBuyer, productValidators.remove, productControllers.remove);
router.get('/detail/:_id', authenticate, productValidators.detail, productControllers.detail);

router.post('/buyer-product-details/:_id', authenticateAdmin,productValidators.productDetails, productControllers.buyerProductDetail);

module.exports = router;