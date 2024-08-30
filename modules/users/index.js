const express = require('express');
const router = express.Router();
const { authenticateUser, authenticate } = require('../../middleware/authentication');
const validators = require('./validators/user');
const userController = require('./controllers/user');
const importFileOnLocal = require('../../lib/multer');

// authRoot of user
router.post('/register', validators.register, userController.register);
router.post('/login', validators.login, userController.login);
router.post('/logout', authenticateUser, userController.logout);

// profile view and update of user
router.post('/list', validators.list, userController.list);
router.get('/profileGetById/:_id', authenticateUser, validators.profile, userController.detailById);
router.get('/profile', authenticateUser, userController.detail);
router.put('/edit/:_id', authenticate, validators.editData, userController.edit);
router.delete('/delete', authenticateUser, userController.deleteAccount);
router.delete('/delete-user', authenticateUser, userController.removeAccount);

// authencation by Otp of User
router.post('/sendVerificationCode', validators.sendVerificationCode, userController.sendVerificationCode);
router.post('/resendCode', validators.resendCode, userController.resendCode);
router.post('/verifyCode', validators.verifyCode, userController.verifyCode);

// User can change their credential
router.post('/changePassword', authenticateUser, validators.changePassword, userController.changePassword);
router.post('/resetPassword', validators.resetPassword, userController.resetPassword);

// Import and Export of User Data
router.get('/export-user', authenticateUser, userController.exportsUserData);
router.post('/import-user', importFileOnLocal, userController.importUserData);

// Rest Route According to Requirement of Project

router.get('/details/:_id', authenticate, userController.detailsForAdmin);

module.exports = router;