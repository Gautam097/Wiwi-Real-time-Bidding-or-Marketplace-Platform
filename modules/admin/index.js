const express = require('express');
const router = express.Router();
const { authenticateAdmin } = require('../../middleware/authentication');

const adminValidators = require('./validators/admin');
const adminController = require('./controllers/admin');

const helpAndSupportValidators = require('./validators/helpSupport');
const helpAndSupportControllers = require('./controllers/helpSupport')

//admin
router.post('/list',authenticateAdmin, adminValidators.list, adminController.list);
router.post('/add', adminValidators.addAdmin, adminController.register);
router.put('/edit/:_id',authenticateAdmin, adminValidators.editAdmin, adminController.edit);
router.post('/login', adminValidators.login, adminController.login);
router.post('/logout', authenticateAdmin, adminController.logout);
router.put('/changePassword/:_id', authenticateAdmin, adminValidators.changePassword, adminController.changePassword);

// Help And Support

router.post('/support/list', authenticateAdmin, helpAndSupportValidators.list, helpAndSupportControllers.list);
router.post('/support/add', authenticateAdmin, helpAndSupportValidators.add, helpAndSupportControllers.add);
router.put('/support/update/:_id', authenticateAdmin, helpAndSupportValidators.update, helpAndSupportControllers.update);
router.delete('/support/remove/:_id', authenticateAdmin, helpAndSupportValidators.remove, helpAndSupportControllers.remove);
router.get('/support/detail/:_id', authenticateAdmin, helpAndSupportValidators.detail, helpAndSupportControllers.detail);

module.exports = router;