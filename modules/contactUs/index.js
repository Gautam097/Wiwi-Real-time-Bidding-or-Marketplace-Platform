const express = require('express');
const router = express.Router();
const validators = require('./validators/contact.validation');
const { authenticateAdmin, authenticate } = require('../../middleware/authentication');
const contactController = require('./controllers/contact');


router.post('/add', authenticate, validators.submitContact, contactController.submitContactForm);
router.post('/list', authenticateAdmin, validators.list, contactController.list);

module.exports = router;