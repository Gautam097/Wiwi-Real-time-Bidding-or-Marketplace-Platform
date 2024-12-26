const express = require('express');
const router = express.Router();
const { authenticate, authenticateBuyer, authenticateSeller } = require('../../middleware/authentication');

const ratingValidators = require('./validators/rate');
const ratingControllers = require('./controllers/rate');

router.post('/create', authenticate, ratingValidators.createRating, ratingControllers.createRating);
router.post('/list', authenticate, ratingValidators.list, ratingControllers.list);
router.put('/update/:_id', authenticate, ratingValidators.update, ratingControllers.updateRating);
router.get('/detail/:_id', authenticate, ratingValidators.detail, ratingControllers.detailRating);
router.delete('/delete/:_id', authenticate, ratingValidators.remove, ratingControllers.deleteRating);

module.exports = router;