const express = require('express');
const router = express.Router();

const feedbackValidator = require('./validators/feedback');
const feedbackController = require('./controllers/feedback');

const { authenticate, authenticateAdmin } = require('../../middleware/authentication');

router.post('/add', authenticate, feedbackValidator.add, feedbackController.add);
router.post('/list', authenticate, feedbackValidator.list, feedbackController.list);
router.get('/details/:_id', authenticate, feedbackValidator.detail, feedbackController.details);
router.put('/edit/:_id', authenticateAdmin, feedbackValidator.edit, feedbackController.updateFeedback);
router.delete('/delete/:_id', authenticateAdmin, feedbackValidator.remove, feedbackController.deleteFeedback);

module.exports = router;