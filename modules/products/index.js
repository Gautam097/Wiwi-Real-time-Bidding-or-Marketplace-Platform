const express = require('express');
const router = express.Router();
const { authenticate, authenticateBuyer, authenticateSeller } = require('../../middleware/authentication');

const productValidators = require('./validators/product');
const productControllers = require('./controllers/product');

router.post('/seller-product-list', authenticate, productValidators.list, productControllers.list); // listing all products in seller side & and admin side also 
router.post('/add', authenticateBuyer, productValidators.add, productControllers.add);
router.put('/update/:_id', authenticateBuyer, productValidators.update, productControllers.update);
router.delete('/remove/:_id', authenticate, productValidators.remove, productControllers.remove);
router.get('/detail/:_id', authenticate, productValidators.detail, productControllers.detail);

router.post('/buyer-product-list', authenticateBuyer, productValidators.BuyerOwnProductList, productControllers.BuyerOwnProductList);
router.post('/buyer-current-product-list', authenticateBuyer, productValidators.BuyerOwnProductList, productControllers.BuyerCurrentProductList);
router.post('/buyer-past-product-list', authenticateBuyer, productControllers.buyerOwnProductHistory);
router.post('/listSelectedCategoryProduct', authenticateSeller, productControllers.selectedCategoryProduct);

router.post('/trackorders', authenticateBuyer, productValidators.trackYourOrder, productControllers.trackYourOrders);
router.post('/historyProduct-details/:_id', authenticateBuyer, productValidators.historyProductDetails, productControllers.historyProductDetails);

module.exports = router;