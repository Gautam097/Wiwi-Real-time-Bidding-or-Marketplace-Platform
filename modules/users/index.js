const express = require('express');
const router = express.Router();
const { authenticateUser, authenticate } = require('../../middleware/authentication');
const validators = require('./validators/user');
const userController = require('./controllers/user');
const importFileOnLocal = require('../../lib/multer');

router.post('/register', validators.register, userController.register);

router.post('/login', validators.login, userController.login);

router.post('/list', validators.list, userController.list);

router.get('/profileGetById/:_id', authenticateUser, validators.profile, userController.detailById);

router.get('/profile', authenticateUser, userController.detail);

router.put('/edit/:_id', authenticate, validators.editData, userController.edit);

router.post('/logout', authenticateUser, userController.logout);

router.post('/sendVerificationCode', validators.sendVerificationCode, userController.sendVerificationCode);

router.post('/resendCode', validators.resendCode, userController.resendCode);

router.post('/changePassword', authenticateUser, validators.changePassword, userController.changePassword);

router.post('/verifyCode', validators.verifyCode, userController.verifyCode);

router.post('/resetPassword', validators.resetPassword, userController.resetPassword);

router.delete('/delete', authenticateUser, userController.deleteAccount);

router.delete('/delete-user', authenticateUser, userController.removeAccount);

router.get('/export-user', authenticateUser, userController.exportsUserData);

router.post('/import-user', importFileOnLocal, userController.importUserData);

router.get('/details/:_id', authenticate, userController.detailsForAdmin);

module.exports = router;