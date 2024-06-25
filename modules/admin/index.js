const express = require('express');
const router = express.Router();
const { authenticateAdmin, authenticate, authenticateUser } = require('../../middleware/authentication');

const adminValidators = require('./validators/admin');
const adminController = require('./controllers/admin');

//admin
router.post('/list',authenticateAdmin, adminValidators.list, adminController.list);
router.post('/add', adminValidators.addAdmin, adminController.register);
router.put('/edit/:_id',authenticateAdmin, adminValidators.editAdmin, adminController.edit);
router.post('/login', adminValidators.login, adminController.login);
router.post('/logout', authenticateAdmin, adminController.logout);
router.put('/changePassword/:_id', authenticateAdmin, adminValidators.changePassword, adminController.changePassword);

module.exports = router;