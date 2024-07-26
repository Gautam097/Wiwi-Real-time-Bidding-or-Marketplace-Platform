const express = require('express');
const router = express.Router();
const { authenticate, authenticateBuyer, authenticateAdmin, authenticateSeller } = require('../../middleware/authentication');

const productValidators = require('./validators/product');
const productControllers = require('./controllers/product');

router.post('/list', authenticate, productValidators.list, productControllers.list);
router.post('/add', authenticateBuyer, productValidators.add, productControllers.add);
router.put('/update/:_id', authenticateBuyer, productValidators.update, productControllers.update);
router.delete('/remove/:_id', authenticate, productValidators.remove, productControllers.remove);
router.get('/detail/:_id', authenticate, productValidators.detail, productControllers.detail);

// I have to make product listing of specific user like if in app enter with role buyer then can only see product which he added and their current & past products
router.post('/buyer-product-list', authenticateBuyer, productValidators.personalList, productControllers.personnelList);

router.post('/current-past-products', authenticateBuyer, productControllers.currentAndPastProductListing);

router.post ('/listSelectedCategoryProduct', authenticateSeller,productControllers.selectedCategoryProduct);

module.exports = router;