'use strict'
const utils = require('../../../utils/globals');
const service = require('../services/admin');
const logger = require('../../../config/logger');
const categoryService = require('../../category/services/category');

exports.register = async (req, res) => {
    try {
        let data = req.body;

        const email = data.email.toLowerCase();

        let userExist = await service.findOne({
            email: email,
            status: { $in: ['inactive', 'deleted', 'blocked', 'active'] },
            role: 'Admin'
        });

        if (userExist) {
            let userStatus = userExist.status;

            return utils.sendErrorResponse({ message: __(`ACCOUNT_ALREADY_EXIST_AND_STATUS_IS_${userStatus}`), data: {} }, res);
        }

        let getHash = await utils.hashPassword(data.password);
        data.password = getHash.hashedPassword;
        data.salt = getHash.salt;
        data.role = 'Admin';

        let admin = await service.createOne(data);
        return utils.sendSuccessResponse({ message: __("ADMIN_CREATE_SUCCESS"), data: admin }, res);
    }
    catch (error) {
        logger.error(req.logAction, "Admin add error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Add Admin Controller";
        utils.sendErrorResponse(error, res);
    }
}

exports.list = async (req, res) => {
    try {
        let data = req.body;
        var pageSize = data.limit || 10;
        var sortByField = data.orderBy || "dateCreatedUtc";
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
            obj.role = obj.role
        }
        else {
            obj.role = 'Admin'
        }

        let count = await service.countData(obj);
        let aggregateList = await service.aggregateList(obj, sortByField, sortOrder, pageNo, pageSize);
        if (aggregateList.length == 0) {
            return utils.sendSuccessResponse({ message: __("ADMIN_LIST_EMPTY"), data: [], count: 0 }, res);
        };
        return utils.sendSuccessResponse({ message: __("ADMIN_LIST_SUCCESS"), data: aggregateList, count: count }, res);
    }

    catch (error) {
        logger.error(req.logAction, "Admin list error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Admin list controller";
        utils.sendErrorResponse(error, res);
    }
}

exports.edit = async (req, res) => {
    try {
        let data = req.body;
        let userExist = await service.findOne({ _id: req.params._id });

        if (!userExist) {
            return utils.sendErrorResponse({ message: __("ACCOUNT_DOES_NOT_EXIST"), data: {} }, res);
        }

        if (data.password) {
            delete data.password;
            delete data.salt;
        }

        // Handle userAddress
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
                }
            } else {
                // Push new address
                await service.findAndUpdate(
                    { _id: userExist._id },
                    { $push: { userAddress: data.userAddress } }
                );
            }
            // Remove userAddress from data to avoid overriding the whole array
            delete data.userAddress;
        }

        // Handle sellerSelectedCategories
        if (data.sellerSelectedCategories) {
            // Replace existing sellerSelectedCategories with new ones
            await service.findAndUpdate(
                { _id: userExist._id },
                { $set: { sellerSelectedCategories: data.sellerSelectedCategories } }
            );
            // Remove sellerSelectedCategories from data to avoid overriding the whole array
            delete data.sellerSelectedCategories;
        }

        const user = await service.findAndUpdate({ _id: userExist._id }, { $set: data });

        return utils.sendSuccessResponse({ message: __("PROFILE_UPDATE_SUCCESS"), data: user }, res);
    } catch (error) {
        logger.error(req.logAction, "Admin Edit error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Admin Edit controller";
        utils.sendErrorResponse(error, res);
    }
};

exports.login = async (req, res) => {
    try {
        let body = req.body;

        // Find admin with status other than 'inactive', 'blocked', or 'deleted'
        const admin = await service.findOne({
            email: body.email,
            role: 'Admin'
        });

        // Check if admin is null
        if (!admin) {
            return utils.sendErrorResponse({ message: __("ADMIN_NOT_FOUND"), data: {} }, res);
        }

        // Check account status
        let adminStatus = admin.status;
        if (['inactive', 'blocked', 'deleted'].includes(adminStatus)) {
            return utils.sendErrorResponse({ message: __(`YOUR_ACCOUNT_STATUS_IS_${adminStatus}`), data: {} }, res);
        }

        // Verify password
        let isPasswordValid = await utils.verifyPassword(admin.password, body.password);
        if (!isPasswordValid) {
            return utils.sendErrorResponse({ message: __("INCORRECT_PASSWORD"), data: {} }, res);
        }

        // Generate token and update user
        const token = await utils.generateToken(admin);
        const updatedUser = await service.updateById(admin._id, { $set: { authToken: token, loginDateTime: Date.now() } });

        return utils.sendSuccessResponse({ message: __("LOGIN_SUCCESS"), data: updatedUser }, res, { token: token });
    } catch (error) {
        logger.error(req.logAction, "Admin login error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Admin login controller";
        utils.sendErrorResponse(error, res);
    }
}

exports.logout = async (req, res) => {
    try {
        const admin = await service.updateById(req.admin._id,
            {
                $set: {
                    authToken: null,
                    logoutDateTime: Date.now()
                }
            });
        if (!admin) {
            return utils.sendErrorResponse({ message: __("ACCOUNT_DOES_NOT_EXIST"), data: {} }, res);
        };
        return utils.sendSuccessResponse({ message: __("LOGOUT_SUCCESS"), data: {} }, res);

    }
    catch (error) {
        logger.error(req.logAction, "Admin logout error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Admin logout controller";
        utils.sendErrorResponse(error, res);
    }
}

exports.changePassword = async (req, res) => {
    try {
        let isPasswordValid = await utils.verifyPassword(req.admin.password, req.body.oldPassword);
        if (!isPasswordValid) {
            return utils.sendErrorResponse({ message: __("INCORRECT_PASSWORD"), data: {} }, res);
        };
        let getHash = await utils.hashPassword(req.body.newPassword);
        await service.findAndUpdate({
            _id: req.admin._id
        }, {
            $set: {
                password: getHash.hashedPassword,
                salt: getHash.salt
            }
        });
        return utils.sendSuccessResponse({ message: __("CHANGE_PASSWORD_SUCCESS"), data: {} }, res);
    }
    catch (error) {
        logger.error(req.logAction, "Admin change password error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Admin change password controller";
        utils.sendErrorResponse(error, res);
    }
}

exports.dashboardCount = async (req, res) => {
    try {

        let allUser = await service.countData();
        let sellerCount = await service.countData({ role: 'Seller' });
        let buyerCount = await service.countData({ role: 'Buyer' });
        let categoriesCount = await categoryService.countData();

        if (allUser || sellerCount || buyerCount || categoriesCount) {
            return utils.sendSuccessResponse({
                message: __("DASHBOARD_DATA_SUCCESS"),
                data: {
                    "AllUser": allUser,
                    "Seller": sellerCount,
                    "Buyer": buyerCount,
                    "Category": categoriesCount
                }
            }, res);
        }

        return utils.sendSuccessResponse({
            message: __("NO_DASHBOARD_DATA_FOUND"),
            data: {}
        }, res);

    } catch (error) {
        logger.error(req.logAction, "Admin DashBoard error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Admin Dashboard showing user controller";
        utils.sendErrorResponse(error, res);
    }
};

// deleteUserAccount
exports.deleteUserAccount = async (req, res) => {
    try {
        let user = await service.findOne({ "_id": req.params._id });

        if (!user) {
            return utils.sendErrorResponse({ message: __("USER_NOT_EXIST") });
        }

        await service.findAndUpdate({
            "_id": user._id
        }, {
            $set: {
                status: "inactive"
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