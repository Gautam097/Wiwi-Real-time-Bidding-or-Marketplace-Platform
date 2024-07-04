const express = require('express');
const router = express.Router();
const { authenticate } = require('../../middleware/authentication')

const bidsValidators = require('./validators/bids');
const bidsControllers = require('./controllers/bids');

router.post('/list' , bidsValidators.list, bidsControllers.list);
router.post('/list-populate' , bidsValidators.list, bidsControllers.listWithPopulated);
router.post('/add', authenticate, bidsValidators.add, bidsControllers.add);
router.put('/update/:_id', authenticate, bidsValidators.update, bidsControllers.update);
router.delete('/remove/:_id', authenticate, bidsValidators.remove, bidsControllers.remove);
router.get('/detail/:_id', authenticate, bidsValidators.detail, bidsControllers.detail);

module.exports = router;