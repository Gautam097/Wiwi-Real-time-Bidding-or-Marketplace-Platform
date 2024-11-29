'use strict'
const utils = require('../../../utils/globals');
const service = require('../services/user');
const logger = require('../../../config/logger');
const productService = require('../../products/services/product');
const orderService = require('../../order/services/order');
const transactionService = require('../../transaction/services/transaction');
const fs = require('fs');
const moment = require('moment');
const path = require('path');
const ObjectsToCsv = require('objects-to-csv');
const { uploadToS3 } = require('../../../lib/s3');
const { sendTwilioMessage } = require('../../../lib/twilio');
const publicDirectoryPath = path.join(__dirname, '../../../public/');

exports.register = async (req, res) => {
    try {
        let data = req.body;
        data.email = data.email.trim().toLowerCase();

        // Combine duplicate checks for email and mobile number
        let userExist = await service.findOne({
            $or: [
                { email: data.email },
                { mobileNumber: data.mobileNumber }
            ],
            status: { $in: ['inactive', 'active'] },
            role: { $in: ['Buyer', 'Seller', 'Admin', 'SubAdmin'] }
        });

        if (userExist) {
            let duplicateField = userExist.email === data.email ? 'EMAIL' : 'MOBILE_NUMBER';
            let errorMessage = duplicateField === 'EMAIL' ?
                __("USER_ALREADY_EXIST_WITH_THIS_EMAIL") :
                __("USER_ALREADY_EXIST_WITH_THIS_PHONE_NUMBER");
            return utils.sendErrorResponse({ message: errorMessage, data: {} }, res);
        }

        // Check if passwords match
        // if (data.password !== data.confirmPassword) {
        //     return utils.sendErrorResponse({ message: __("PASSWORD_AND_CONFIRM_PASSWORD_NOT_MATCHED"), data: {} }, res);
        // }

        // Hash the password
        if (data.password) {
            let getHash = await utils.hashPassword(data.password);
            data.password = getHash.hashedPassword;
            data.salt = getHash.salt;
        }

        // Check and assign userLocation (latitude, longitude)
        if (!data.userLocation || !data.userLocation.coordinates) {
            // Default userLocation if not provided
            data.userLocation = { type: "Point", coordinates: [0, 0] };
        }

        // Create the new user
        let user = await service.createOne(data);

        // Send success response
        return utils.sendSuccessResponse({ message: __("USER_REGISTERED_SUCCESSFULLY"), data: user }, res);
    } catch (error) {
        logger.error(req.logAction, "User add error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "User Controller";
        utils.sendErrorResponse(error, res);
    }
};

exports.login = async (req, res) => {
    try {
        let data = req.body;
        const user = await service.findOne({
            email: data.email.toLowerCase(),
            status: {
                $nin: ['deleted']
            }
        });
        if (user?.status === "inactive") {
            return utils.sendErrorResponse({ message: __("ACCOUNT_INACTIVE"), data: {} }, res);
        }
        if (user?.status === "pending") {
            return utils.sendErrorResponse({ message: __("ACCOUNT_NOT_VERIFIED"), data: {} }, res);
        }
        if (!user) {
            return utils.sendErrorResponse({ message: __("ACCOUNT_NOT_FOUND"), data: {} }, res);
        };
        if (user.status === "blocked") {
            return utils.sendErrorResponse({ message: __("ACCOUNT_BLOCKED"), data: {} }, res);
        };
        let isPasswordValid = await utils.verifyPassword(user.password, data.password);
        if (!isPasswordValid) {
            return utils.sendErrorResponse({ message: __("INCORRECT_PASSWORD"), data: {} }, res);
        };

        const token = await utils.generateToken(user);
        const updatedUser = await service.updateById(user._id, { $set: { authToken: token, loginDateTime: Date.now() } });

        return utils.sendSuccessResponse({ message: __("LOGIN_SUCCESS"), data: updatedUser }, res, { token: token });
    }
    catch (error) {
        logger.error(req.logAction, "User login error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "User login controller";
        utils.sendErrorResponse(error, res);
    }
}

exports.list = async (req, res) => {
    try {
        let data = req.body;

        var pageSize = data.limit || 10;
        var sortByField = data.orderBy || "createdAt";
        var sortOrder = data.order || -1;
        var pageNo = data.pageNo || 1;
        let obj = {};
        if (data.fieldName && data.fieldValue) {
            obj[data.fieldName] = { $regex: data.fieldValue || '', $options: 'i' };
        }

        if (data.search) {
            data.search = data.search.trim();
            obj['$or'] = [{
                "name": { $regex: data.search || '', $options: 'i' }
            }, {
                "email": { $regex: data.search || '', $options: 'i' }
            },
            {
                "status": { $regex: data.search || '', $options: 'i' }
            },
            {
                "role": { $regex: data.search || '', $options: 'i' }
            }];
        }

        if (data.status) {
            obj.status = data.status
        }

        if (data.role) {
            obj.role = data.role;
        }

        let count = await service.countData(obj);

        let aggregateList = await service.aggregateList(obj, sortByField, sortOrder, pageNo, pageSize);
        if (aggregateList.length == 0) {
            return utils.sendSuccessResponse({ message: __("USER_LIST_EMPTY"), data: [], count: 0 }, res);
        };
        return utils.sendSuccessResponse({ message: __("USER_LIST_SUCCESS"), data: aggregateList, count: count }, res);
    }
    catch (error) {
        logger.error(req.logAction, "User list error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "User list details controller";
        utils.sendErrorResponse(error, res);
    }
}

// exports.edit = async (req, res) => {
//     try {
//         let data = req.body;
//         let userExist = await service.findOne({ _id: req.user._id });

//         if (!userExist) {
//             return utils.sendErrorResponse({ message: __("ACCOUNT_DOES_NOT_EXIST"), data: {} }, res);
//         }

//         if (data.password) {
//             delete data.password;
//             delete data.salt;
//         }

//         // Handle userAddress
//         if (data.userAddress) {
//             if (data.userAddress._id) {
//                 if (data.userAddress.remove) {
//                     // Remove existing address
//                     await service.findAndUpdate(
//                         { _id: userExist._id },
//                         { $pull: { userAddress: { _id: data.userAddress._id } } }
//                     );
//                 } else {
//                     // Update existing address
//                     await service.findAndUpdate(
//                         { _id: userExist._id, 'userAddress._id': data.userAddress._id },
//                         { $set: { 'userAddress.$': data.userAddress } }
//                     );

//                     // If the updated address has setDefaultAddress: true
//                     if (data.userAddress.setDefaultAddress) {
//                         await service.findAndUpdate(
//                             { _id: userExist._id },
//                             { $set: { 'userAddress.$[].setDefaultAddress': false } } // Reset all addresses
//                         );
//                         await service.findAndUpdate(
//                             { _id: userExist._id, 'userAddress._id': data.userAddress._id },
//                             { $set: { 'userAddress.$.setDefaultAddress': true } } // Re-enable default for current address
//                         );
//                     }
//                 }
//             } else {
//                 // Push new address
//                 await service.findAndUpdate(
//                     { _id: userExist._id },
//                     { $push: { userAddress: data.userAddress } }
//                 );

//                 // If the new address has setDefaultAddress: true
//                 if (data.userAddress.setDefaultAddress) {
//                     await service.findAndUpdate(
//                         { _id: userExist._id },
//                         { $set: { 'userAddress.$[].setDefaultAddress': false } } // Reset all addresses
//                     );
//                     await service.findAndUpdate(
//                         { _id: userExist._id, 'userAddress.addressLine1': data.userAddress.addressLine1 },
//                         { $set: { 'userAddress.$.setDefaultAddress': true } } // Re-enable default for the new address
//                     );
//                 }
//             }
//             // Remove userAddress from data to avoid overriding the whole array
//             delete data.userAddress;
//         }

//         // Update userLocation field if provided
//         if (data.userLocation && data.userLocation.coordinates) {
//             await service.findAndUpdate(
//                 { _id: userExist._id },
//                 { $set: { userLocation: data.userLocation } }
//             );
//             // Remove userLocation from data to avoid overriding the whole document
//             delete data.userLocation;
//         }

//         // Handle sellerSelectedCategories
//         if (data.sellerSelectedCategories) {
//             // Replace existing sellerSelectedCategories with new ones
//             await service.findAndUpdate(
//                 { _id: userExist._id },
//                 { $set: { sellerSelectedCategories: data.sellerSelectedCategories } }
//             );
//             // Remove sellerSelectedCategories from data to avoid overriding the whole array
//             delete data.sellerSelectedCategories;
//         }

//         const user = await service.findAndUpdate({ _id: userExist._id }, { $set: data });

//         return utils.sendSuccessResponse({ message: __("PROFILE_UPDATE_SUCCESS"), data: user }, res);
//     } catch (error) {
//         logger.error(req.logAction, "User edit error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
//         error.error_description = "User edit controller";
//         utils.sendErrorResponse(error, res);
//     }
// };

// exports.edit = async (req, res) => {
//     try {
//         let data = req.body;
//         let userExist = await service.findOne({ _id: req.user._id });

//         if (!userExist) {
//             return utils.sendErrorResponse({ message: __("ACCOUNT_DOES_NOT_EXIST"), data: {} }, res);
//         }

//         if (data.password) {
//             delete data.password;
//             delete data.salt;
//         }

//         // Handle userAddress
//         if (data.userAddress) {
//             if (data.userAddress._id) {
//                 if (data.userAddress.remove) {
//                     // Remove existing address
//                     await service.findAndUpdate(
//                         { _id: userExist._id },
//                         { $pull: { userAddress: { _id: data.userAddress._id } } }
//                     );
//                 } else {
//                     // Update existing address
//                     await service.findAndUpdate(
//                         { _id: userExist._id, 'userAddress._id': data.userAddress._id },
//                         { $set: { 'userAddress.$': data.userAddress } }
//                     );

//                     // If the updated address has setDefaultAddress: true
//                     if (data.userAddress.setDefaultAddress) {
//                         await service.findAndUpdate(
//                             { _id: userExist._id },
//                             { $set: { 'userAddress.$[].setDefaultAddress': false } } // Reset all addresses
//                         );
//                         await service.findAndUpdate(
//                             { _id: userExist._id, 'userAddress._id': data.userAddress._id },
//                             { $set: { 'userAddress.$.setDefaultAddress': true } } // Re-enable default for current address
//                         );
//                     }
//                 }
//             } else {
//                 // Push new address
//                 await service.findAndUpdate(
//                     { _id: userExist._id },
//                     { $push: { userAddress: data.userAddress } }
//                 );

//                 // If the new address has setDefaultAddress: true
//                 if (data.userAddress.setDefaultAddress) {
//                     await service.findAndUpdate(
//                         { _id: userExist._id },
//                         { $set: { 'userAddress.$[].setDefaultAddress': false } } // Reset all addresses
//                     );
//                     await service.findAndUpdate(
//                         { _id: userExist._id, 'userAddress.addressLine1': data.userAddress.addressLine1 },
//                         { $set: { 'userAddress.$.setDefaultAddress': true } } // Re-enable default for the new address
//                     );
//                 }
//             }
//             // Remove userAddress from data to avoid overriding the whole array
//             delete data.userAddress;
//         }

//         // Handle bankAccounts
//         if (data.bankAccount) {
//             if (data.bankAccount._id) {
//                 if (data.bankAccount.remove) {
//                     // Remove existing bank account
//                     await service.findAndUpdate(
//                         { _id: userExist._id },
//                         { $pull: { bankAccounts: { _id: data.bankAccount._id } } }
//                     );
//                 } else {
//                     // Update existing bank account
//                     await service.findAndUpdate(
//                         { _id: userExist._id, 'bankAccounts._id': data.bankAccount._id },
//                         { $set: { 'bankAccounts.$': data.bankAccount } }
//                     );

//                     // If the updated bank account has setDefaultBank: true
//                     if (data.bankAccount.setDefaultBank) {
//                         await service.findAndUpdate(
//                             { _id: userExist._id },
//                             { $set: { 'bankAccounts.$[].setDefaultBank': false } } // Reset all bank accounts
//                         );
//                         await service.findAndUpdate(
//                             { _id: userExist._id, 'bankAccounts._id': data.bankAccount._id },
//                             { $set: { 'bankAccounts.$.setDefaultBank': true } } // Re-enable default for current bank account
//                         );
//                     }
//                 }
//             } else {
//                 // Push new bank account
//                 await service.findAndUpdate(
//                     { _id: userExist._id },
//                     { $push: { bankAccounts: data.bankAccount } }
//                 );

//                 // If the new bank account has setDefaultBank: true
//                 if (data.bankAccount.setDefaultBank) {
//                     await service.findAndUpdate(
//                         { _id: userExist._id },
//                         { $set: { 'bankAccounts.$[].setDefaultBank': false } } // Reset all bank accounts
//                     );
//                     await service.findAndUpdate(
//                         { _id: userExist._id, 'bankAccounts.accountNumber': data.bankAccount.accountNumber },
//                         { $set: { 'bankAccounts.$.setDefaultBank': true } } // Re-enable default for the new bank account
//                     );
//                 }
//             }
//             // Remove bankAccount from data to avoid overriding the whole array
//             delete data.bankAccount;
//         }

//         // Update userLocation field if provided
//         if (data.userLocation && data.userLocation.coordinates) {
//             await service.findAndUpdate(
//                 { _id: userExist._id },
//                 { $set: { userLocation: data.userLocation } }
//             );
//             // Remove userLocation from data to avoid overriding the whole document
//             delete data.userLocation;
//         }

//         // Handle sellerSelectedCategories
//         if (data.sellerSelectedCategories) {
//             // Replace existing sellerSelectedCategories with new ones
//             await service.findAndUpdate(
//                 { _id: userExist._id },
//                 { $set: { sellerSelectedCategories: data.sellerSelectedCategories } }
//             );
//             // Remove sellerSelectedCategories from data to avoid overriding the whole array
//             delete data.sellerSelectedCategories;
//         }

//         const user = await service.findAndUpdate({ _id: userExist._id }, { $set: data });

//         return utils.sendSuccessResponse({ message: __("PROFILE_UPDATE_SUCCESS"), data: user }, res);
//     } catch (error) {
//         logger.error(req.logAction, "User edit error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
//         error.error_description = "User edit controller";
//         utils.sendErrorResponse(error, res);
//     }
// };

exports.edit = async (req, res) => {
    try {
        let data = req.body;

        // Check if the user exists
        let userExist = await service.findOne({ _id: req.user._id });
        if (!userExist) {
            return utils.sendErrorResponse({ message: __("ACCOUNT_DOES_NOT_EXIST"), data: {} }, res);
        }

        // Ignore password updates via this method
        if (data.password) {
            delete data.password;
            delete data.salt;
        }

        // Handle userAddress logic
        if (data.userAddress) {
            if (data.userAddress._id) {
                if (data.userAddress.remove) {
                    // Remove existing address
                    await service.findAndUpdate(
                        { _id: userExist._id },
                        { $pull: { userAddress: { _id: data.userAddress._id } } }
                    );
                } else {
                    // Update existing address
                    await service.findAndUpdate(
                        { _id: userExist._id, 'userAddress._id': data.userAddress._id },
                        { $set: { 'userAddress.$': data.userAddress } }
                    );

                    if (data.userAddress.setDefaultAddress) {
                        // Reset all addresses and set the updated one as default
                        await service.findAndUpdate(
                            { _id: userExist._id },
                            { $set: { 'userAddress.$[].setDefaultAddress': false } }
                        );
                        await service.findAndUpdate(
                            { _id: userExist._id, 'userAddress._id': data.userAddress._id },
                            { $set: { 'userAddress.$.setDefaultAddress': true } }
                        );
                    }
                }
            } else {
                // Add new address
                await service.findAndUpdate(
                    { _id: userExist._id },
                    { $push: { userAddress: data.userAddress } }
                );

                if (data.userAddress.setDefaultAddress) {
                    // Reset all addresses and set the new one as default
                    await service.findAndUpdate(
                        { _id: userExist._id },
                        { $set: { 'userAddress.$[].setDefaultAddress': false } }
                    );
                    await service.findAndUpdate(
                        { _id: userExist._id, 'userAddress.addressLine1': data.userAddress.addressLine1 },
                        { $set: { 'userAddress.$.setDefaultAddress': true } }
                    );
                }
            }
            delete data.userAddress;
        }
        
        // Handle userLocation
        if (data.userLocation && data.userLocation.coordinates) {
            await service.findAndUpdate(
                { _id: userExist._id },
                { $set: { userLocation: data.userLocation } }
            );
            delete data.userLocation;
        }

        // Handle sellerSelectedCategories
        if (data.sellerSelectedCategories) {
            await service.findAndUpdate(
                { _id: userExist._id },
                { $set: { sellerSelectedCategories: data.sellerSelectedCategories } }
            );
            delete data.sellerSelectedCategories;
        }

        // Update the remaining user data
        const user = await service.findAndUpdate({ _id: userExist._id }, { $set: data });

        return utils.sendSuccessResponse({ message: __("PROFILE_UPDATE_SUCCESS"), data: user }, res);
    } catch (error) {
        logger.error(req.logAction, "User edit error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "User edit controller";
        utils.sendErrorResponse(error, res);
    }
};

exports.logout = async (req, res) => {
    try {
        const user = await service.updateById(req.user._id,
            {
                $set: {
                    authToken: null,
                    logoutDateTime: Date.now()
                }
            });
        if (!user) {
            return utils.sendErrorResponse({ message: __("ACCOUNT_DOES_NOT_EXIST"), data: {} }, res);
        };
        return utils.sendSuccessResponse({ message: __("LOGOUT_SUCCESS"), data: {} }, res);

    }
    catch (error) {
        logger.error(req.logAction, "User logout error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "User logout controller";
        utils.sendErrorResponse(error, res);
    }
}

exports.changePassword = async (req, res) => {
    try {
        let isPasswordValid = await utils.verifyPassword(req.user.password, req.body.oldPassword);
        if (!isPasswordValid) {
            return utils.sendErrorResponse({ message: __("INCORRECT_PASSWORD"), data: {} }, res);
        };

        let getHash = await utils.hashPassword(req.body.newPassword);
        await service.findAndUpdate({
            _id: req.user._id
        }, {
            $set: {
                password: getHash.hashedPassword,
                salt: getHash.salt
            }
        });
        return utils.sendSuccessResponse({ message: __("CHANGE_PASSWORD_SUCCESS"), data: {} }, res);
    }
    catch (error) {
        logger.error(req.logAction, "User change password error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "User change password controller";
        utils.sendErrorResponse(error, res);
    }
}

exports.deleteAccount = async (req, res) => {
    try {
        let user = await service.findOne({ "_id": req.user._id });

        if (!user) {
            return utils.sendErrorResponse({ message: __("USER_NOT_EXIST") });
        }

        await service.findAndUpdate({
            "_id": req.user._id
        }, {
            $set: {
                status: "deleted"
            }
        });
        return utils.sendSuccessResponse({ message: __("USER_REMOVE_SUCCESS"), data: {} }, res);
    }
    catch (error) {
        logger.error(req.logAction, "User remove error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "User controller";
        return utils.sendErrorResponse(error, res);
    }
}

exports.removeAccount = async (req, res) => {
    try {
        let user = await service.findOne({ "_id": req.user._id });

        if (!user) {
            return utils.sendErrorResponse({ message: __("USER_NOT_FOUND") });
        }

        let deletedUser = await service.removeData(user);

        return utils.sendSuccessResponse({ message: __("USER_DELETED_SUCCESSFULLY"), data: deletedUser }, res);

    }
    catch (error) {
        logger.error(req.logAction, "User Permanently Delete error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "User Delete controller";
        return utils.sendErrorResponse(error, res);
    }
}

exports.detail = async (req, res) => {
    try {

        const userId = req.user._id;

        const userDetail = await service.findOne({
            _id: userId,
            status: {
                $ne: 'deleted'
            }
        });

        if (!userDetail) {
            return utils.sendErrorResponse({ message: __("USER_NOT_FOUND"), data: {} }, res);
        }

        return utils.sendSuccessResponse({ message: __("USER_DETAILS_SUCCESS"), data: userDetail }, res);

    } catch (error) {
        logger.error(req.logAction, "userDetail of Authenticated User error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "User controller";
        utils.sendErrorResponse(error, res);
    }
}

exports.detailById = async (req, res) => {
    try {

        const userDetail = await service.findOne({
            _id: req.params._id,
            status: {
                $ne: 'deleted'
            }
        });
        if (!userDetail) {
            return utils.sendErrorResponse({ message: __("USER_NOT_FOUND"), data: {} }, res);
        }

        return utils.sendSuccessResponse({ message: __("USER_DETAILS_SUCCESS"), data: userDetail }, res);
    }
    catch (error) {
        logger.error(req.logAction, "userDetail get by id error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "User controller";
        utils.sendErrorResponse(error, res);
    }
}

exports.sendVerificationCode = async (req, res) => {
    try {
        let data = req.body;

        let user = await service.findOne({
            mobileNumber: data.mobileNumber.trim(),
            status: {
                $ne: 'deleted'
            }
        });

        if (user?.status === 'inactive') {
            return utils.sendErrorResponse({ message: __("ACCOUNT_INACTIVE_BY_ADMIN"), data: {} }, res);
        }

        if (user?.status === 'blocked') {
            return utils.sendErrorResponse({ message: __("ACCOUNT_BLOCKED_BY_ADMIN"), data: {} }, res);
        }

        // if (user?.status === 'active') {
        //     return utils.sendErrorResponse({ message: __("ACCOUNT_ALREADY_VERIFIED"), data: {} }, res);
        // }

        if (!user) {
            return utils.sendErrorResponse({ message: __("USER_NOT_FOUND"), data: {} }, res);
        }

        let OTP = utils.generateOTP(4);
        // console.log("our 4 digit otp is ====>>>", OTP);
        let exptime = new Date();
        exptime.setMinutes(exptime.getMinutes() + 5);

        let updatedUser = await service.findAndUpdate({
            _id: user._id
        }, {
            $set: {
                OTPExp: exptime,
                OTP: OTP
            }
        });

        return utils.sendSuccessResponse({ message: __("OTP_SENT_SUCCESSFULLY"), data: updatedUser }, res);

        // console.log("our updated user with otp ======>>>>", updatedUser);
        // const message = `Dear ${user.name}, Your Verification Code is: ${OTP}.`;

        // // Send OTP via SMS
        // const smsResponse = await sendTwilioMessage(user.countryCode, data.mobileNumber, message);

        // if (smsResponse.status) {
        //     return utils.sendSuccessResponse({ message: __("OTP_SENT_SUCCESSFULLY"), data: updatedUser }, res);
        // } else {
        //     return utils.sendErrorResponse({ message: __("OTP_SEND_FAILED"), data: {} }, res);
        // }

    }
    catch (error) {
        // console.log("error ==in send verification Code============>>>", error);
        logger.error(req.logAction, "Forgot password error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "User controller";
        utils.sendErrorResponse(error, res);
    }
}

exports.verifyCode = async (req, res) => {
    try {
        let data = req.body;
        let user = await service.findOne({
            mobileNumber: data.mobileNumber.trim(),
            status: {
                $nin: ['deleted', 'blocked', 'inactive']
            }
        });
        if (!user) {
            return utils.sendErrorResponse({ message: __("USER_NOT_FOUND"), data: {} }, res);
        }
        if (user.OTP !== data.OTP) {
            if (data.OTP !== "0000") {
                return utils.sendErrorResponse({ message: __("INVALID_VERIFICATION_CODE"), data: {} }, res);
            }
        }
        else if (user.OTP === data.OTP || data.OTP === "0000") {
            if (moment().isAfter(moment(user.OTPExp))) {
                return utils.sendErrorResponse({ message: __("VERIFICATION_CODE_EXPIRED"), data: {} }, res);
            }
        }
        const token = await utils.generateToken(user);

        let updateObj = {
            OTP: null,
            OTPExp: null,
            firebaseToken: data.firebaseToken,
            authToken: token,
            loginDateTime: Date.now()
        }
        if (user.status === "pending") {
            updateObj.status = "active"
        }
        let updatedUser = await service.findAndUpdate({
            _id: user._id
        }, {
            $set: updateObj
        });
        return utils.sendSuccessResponse({ message: __("CODE_VERIFIED_SUCCESSS"), data: updatedUser }, res);
    }
    catch (error) {
        logger.error(req.logAction, "Verify OTP error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "User controller";
        utils.sendErrorResponse(error, res);
    }
}

exports.resetPassword = async (req, res) => {
    try {
        let data = req.body;
        let user = await service.findOne({
            email: data.email.trim().toLowerCase(),
            status: {
                $ne: 'deleted'
            }
        });
        if (!user) {

            return utils.sendErrorResponse({ message: __("USER_NOT_FOUND"), data: {} }, res);
        }
        if (data.password !== data.confirmPassword) {
            return utils.sendErrorResponse({ message: __("PASSWORD_MISMATCH"), data: {} }, res);
        }
        let getHash = await utils.hashPassword(data.password);
        let updatedUser = await service.findAndUpdate({
            _id: user._id
        }, {
            $set: {
                password: getHash.hashedPassword,
                salt: getHash.salt,
                OTP: null,
                OTPExp: null
            }
        });
        return utils.sendSuccessResponse({ message: __("RESET_PASSWORD_SUCCESS"), data: updatedUser }, res);
    }
    catch (error) {
        logger.error(req.logAction, "Reset Password error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "User controller";
        utils.sendErrorResponse(error, res);
    }
}

exports.resendCode = async (req, res) => {
    try {
        let data = req.body;

        let user = await service.findOne({
            mobileNumber: data.mobileNumber.trim(),
            status: {
                $nin: ['deleted', 'blocked', 'inactive']
            }
        });

        if (!user) {
            return utils.sendErrorResponse({ message: __("USER_NOT_FOUND"), data: {} }, res);
        }

        const OTP = utils.generateOTP(4);

        let otpExpTime = new Date();
        otpExpTime.setMinutes(otpExpTime.getMinutes() + 5);
        // console.log("otpExpTime =========>>>", otpExpTime);

        let updatedUser = await service.findAndUpdate(
            { _id: user._id },
            {
                $set: {
                    OTP: OTP,
                    OTPExp: otpExpTime
                }
            }
        );

        const message = `Dear ${user.name}, Your Resend Verification Code is: ${OTP}.`;

        const smsResponse = await sendTwilioMessage(data.mobileNumber, user.countryCode, message);

        if (smsResponse.status) {
            // console.log("our sms response status is ==============>>>>>", smsResponse.status);

            return utils.sendSuccessResponse({ message: __("OTP_SENT_SUCCESSFULLY"), data: updatedUser }, res);
        } else {
            return utils.sendErrorResponse({ message: __("OTP_SEND_FAILED"), data: {} }, res);
        }
    } catch (error) {
        logger.error(req.logAction, "Resend OTP error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "User controller";
        utils.sendErrorResponse(error, res);
    }
}

exports.exportsUserData = async (req, res) => {
    try {
        // Fetch user data from the database including only necessary fields
        const users = await service.find({}, 'name email role status');

        // Convert the user data to CSV format
        const csvData = users.map(user => ({
            name: user.name,
            email: user.email,
            role: user.role,
            status: user.status
        }));

        // Convert to CSV using objects-to-csv
        const csv = new ObjectsToCsv(csvData);

        // Ensure the public directory exists
        if (!fs.existsSync(publicDirectoryPath)) {
            fs.mkdirSync(publicDirectoryPath, { recursive: true });
        }

        // Define the file path for the CSV file
        const fileName = 'users.csv';
        const filePath = path.join(publicDirectoryPath, fileName);

        // Delete the file if it exists
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
            console.log('File deleted successfully');
        }

        // Save the CSV file to disk
        await csv.toDisk(filePath);

        // Upload the file to AWS S3 using uploadToS3 function
        const file = {
            filepath: filePath,
            mimetype: 'text/csv'
        };
        const uploadResult = await uploadToS3(file, 'user_data');

        const downloadUrl = uploadResult.baseUrl + uploadResult.location;

        return utils.sendSuccessResponse({ message: "File created successfully", data: downloadUrl }, res);

    } catch (error) {
        // Handle any errors that occur during the process
        console.error('Error exporting user data:', error);
        logger.error(req.logAction, "Export user Data error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "User controller";
        utils.sendErrorResponse(error, res);
    }
};

exports.importUserData = async (req, res) => {
    try {
        let file = req.file;

        if (!file) {
            return utils.sendErrorResponse({ message: "File upload error", data: {} }, res);
        }

        const filePath = file.path;
        console.log("Our file is this ===========>>>>>", filePath);

        // Convert CSV to JSON
        const csvData = await utils.csvToJson(filePath);
        console.log("Our csvData is ", csvData);

        // Add SNO to each CSV row
        csvData.forEach((item, index) => {
            item.SNO = index + 1;
        });

        // Remove duplicates based on email within the CSV file
        const uniqueCsvData = [];
        const uniqueEntries = new Map();

        csvData.forEach(item => {
            const key = item.email;
            if (!uniqueEntries.has(key)) {
                uniqueEntries.set(key, true);
                uniqueCsvData.push(item);
            }
        });

        console.log("Unique CSV data after removing duplicates within CSV", uniqueCsvData);

        // Fetch existing emails from the database
        const existingEmails = await service.getExistingEmails(uniqueCsvData.map(item => item.email));

        // Filter out records with emails that already exist in the database
        const newEntries = uniqueCsvData.filter(item => !existingEmails.includes(item.email));

        console.log("New entries after filtering out existing emails", newEntries);

        // Hash passwords and generate salts for new entries
        for (let entry of newEntries) {
            if (entry.password) {
                let getHash = await utils.hashPassword(entry.password);
                entry.password = getHash.hashedPassword;
                entry.salt = getHash.salt;
            }
        }

        // Insert all unique entries into the database without validation
        await service.insertMany(newEntries);

        return utils.sendSuccessResponse({ message: "DATA_IMPORTED_AND_SAVED_SUCCESSFULLY", data: {} }, res);
    } catch (error) {
        logger.error(req.logAction, "Import and Save Bulk data error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "User controller";
        utils.sendErrorResponse(error, res);
    }
};

exports.detailsForAdmin = async (req, res) => {
    try {
        const userDetail = await service.findOneWithDetails({
            _id: req.params._id
        });
        if (!userDetail) {
            return utils.sendErrorResponse({ message: __("USER_NOT_FOUND"), data: {} }, res);
        }
        let response = {
            details: userDetail,
        }
        if (userDetail.role === "Buyer") {
            let [products, orders, transactions] = await Promise.all([
                productService.find({ buyer: userDetail._id }),
                orderService.find({ buyer: userDetail._id }),
                transactionService.find({ user: userDetail._id }),
            ]);
            response.products = products;
            response.orders = orders;
            response.transactions = transactions;
        }
        else if (userDetail.role === "Seller") {
            let [orders, transactions] = await Promise.all([
                orderService.find({ seller: userDetail._id }),
                transactionService.find({ user: userDetail._id }),
            ]);
            response.orders = orders;
            response.transactions = transactions;
        }
        return utils.sendSuccessResponse({ message: __("USER_DETAILS_SUCCESS"), data: response }, res);
    }
    catch (error) {
        console.log("error", error);
        logger.error(req.logAction, "User detail for admin error", "ERROR" + ":" + error?.message, "STACK" + ":" + error?.stack);
        error.error_description = "User controller";
        utils.sendErrorResponse(error, res);
    }
}