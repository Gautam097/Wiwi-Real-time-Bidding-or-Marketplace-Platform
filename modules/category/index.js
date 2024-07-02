const express = require('express');
const router = express.Router();
const { authenticate } = require('../../middleware/authentication')

const categoryValidators = require('./validators/category');
const categoryControllers = require('./controllers/category');

router.post('/list' , categoryValidators.list, categoryControllers.list);
router.post('/list-populate' , categoryValidators.list, categoryControllers.listWithPopulated);
router.post('/add', authenticate, categoryValidators.add, categoryControllers.add);
router.put('/update/:_id', authenticate, categoryValidators.update, categoryControllers.update);
router.delete('/remove/:_id', authenticate, categoryValidators.remove, categoryControllers.remove);
router.get('/detail/:_id', authenticate, categoryValidators.detail, categoryControllers.detail);

module.exports = router;