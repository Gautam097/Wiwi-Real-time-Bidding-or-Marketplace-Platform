const express = require('express');
const router = express.Router();
const { authenticate } = require('../../middleware/authentication');

const productValidators = require('./validators/product');
const productControllers = require('./controllers/product');

router.post('/list' , productValidators.list, productControllers.list);
router.post('/add', authenticate, productValidators.add, productControllers.add);
router.put('/update/:_id', authenticate, productValidators.update, productControllers.update);
router.delete('/remove/:_id', authenticate, productValidators.remove, productControllers.remove);
router.get('/detail/:_id', authenticate, productValidators.detail, productControllers.detail);

module.exports = router;