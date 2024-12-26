'use strict'
const utils = require('../../../utils/globals');
const service = require('../services/bankAccount');
const logger = require('../../../config/logger');

exports.addBankAccount = async (req, res) => {
    try {
        let data = req.body;

        // Check if the bank account already exists for the user
        let alreadyExist = await service.findOne({
            accountNumber: data.accountNumber,
            userId: req.user._id, // Ensure uniqueness per user
        });

        if (alreadyExist) {
            return utils.sendErrorResponse({ message: __("BANK_ACCOUNT_ALREADY_EXISTS"), data: {} }, res);
        }

        // If this account is set as default, update all other accounts to setDefaultBank: false
        if (data.setDefaultBank) {
            await service.updateMany(
                { userId: req.user._id, setDefaultBank: true },
                { $set: { setDefaultBank: false } }
            );
        }

        // Associate the account with the logged-in user
        data.userId = req.user._id;

        // Create a new bank account
        let result = await service.createOne(data);

        return utils.sendSuccessResponse({ message: __("BANK_ACCOUNT_ADD_SUCCESS"), data: result }, res);
    } catch (error) {
        logger.error(req.logAction, "Bank account add error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Bank account controller";
        return utils.sendErrorResponse(error, res);
    }
};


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
                accountHolderName: { $regex: data.search || '', $options: 'i' }
            }, {
                bankName: { $regex: data.search || '', $options: 'i' }
            }];
        }

        let count = await service.countData(obj);

        let aggregateList = await service.aggregateList(obj, sortByField, sortOrder, pageNo, pageSize);
        if (aggregateList.length == 0) {
            return utils.sendSuccessResponse({ message: __("BANK_ACCOUNT_LIST_EMPTY"), data: [], count: 0 }, res);
        };
        return utils.sendSuccessResponse({ message: __("BANK_ACCOUNT_LIST_SUCCESS"), data: aggregateList, count: count }, res);
    }
    catch (error) {
        logger.error(req.logAction, "Bank Account list error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Bank Account controller";
        return utils.sendErrorResponse(error, res);
    }
}

exports.getBankList = async (req, res) => {
    try {
        let bankAccount = await service.list({ userId: req.user._id });

        if (!bankAccount) {
            return utils.sendErrorResponse({ message: __("BANK_ACCOUNT_DOES_NOT_EXIST") });
        }
        return utils.sendSuccessResponse({ message: __("BANK_ACCOUNT_LIST"), data: bankAccount }, res);
    }
    catch (error) {
        logger.error(req.logAction, "Bank Account List error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Bank Account controller";
        return utils.sendErrorResponse(error, res);
    }
}

exports.update = async (req, res) => {
    try {
        let data = req.body;
        let bankAccountId = req.params._id;

        // Find the bank account by ID
        let bankAccountExist = await service.findOne({ _id: bankAccountId });

        if (!bankAccountExist) {
            return utils.sendErrorResponse({ message: __("BANK_ACCOUNT_DOES_NOT_EXIST"), data: {} }, res);
        }

        // If the user is setting this account as default, update all other accounts to setDefaultBank: false
        if (data.setDefaultBank === true && bankAccountExist.setDefaultBank !== true) {
            await service.updateMany(
                { userId: bankAccountExist.userId, setDefaultBank: true },
                { $set: { setDefaultBank: false } }
            );
        }

        // Update the bank account with the new data
        let updatedResult = await service.updateById({ _id: bankAccountExist._id }, { $set: data });

        return utils.sendSuccessResponse({ message: __("BANK_ACCOUNT_UPDATE_SUCCESS"), data: updatedResult }, res);
    } catch (error) {
        logger.error(req.logAction, "Bank Account update error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Bank Account controller";
        return utils.sendErrorResponse(error, res);
    }
};


exports.detail = async (req, res) => {
    try {
        let bankAccount = await service.findOne({ "_id": req.params._id });

        if (!bankAccount) {
            return utils.sendErrorResponse({ message: __("BANK_ACCOUNT_NOT_EXIST") });
        }
        return utils.sendSuccessResponse({ message: __("BANK_ACCOUNT_DETAILS_SUCCESS"), data: bankAccount }, res);
    }
    catch (error) {
        logger.error(req.logAction, "Bank Account detail error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Bank Account controller";
        return utils.sendErrorResponse(error, res);
    }
}

exports.remove = async (req, res) => {
    try {
        let bankAccount = await service.findOne({ "_id": req.params._id });

        if (!bankAccount) {
            return utils.sendErrorResponse({ message: __("BANK_ACCOUNT_NOT_EXIST") });
        }

        // If the bank account to be deleted is the default one (setDefaultBank: true)
        if (bankAccount.setDefaultBank) {
            // Find another bank account for the same user to set as default
            let nextDefaultBankAccount = await service.findOne({
                userId: req.user._id,
                _id: { $ne: bankAccount._id } // Exclude the account being deleted
            });

            if (nextDefaultBankAccount) {
                // Set the found account as the new default
                await service.updateById(nextDefaultBankAccount._id, { setDefaultBank: true });
                // console.log("Updated new default bank account after deletion: ", nextDefaultBankAccount);
            } else {
                // Handle the case when there is no other bank account to set as default
                console.log("No other bank accounts to set as default.");
            }
        }

        // Delete the bank account
        await service.removeData({ "_id": req.params._id });

        return utils.sendSuccessResponse({ message: __("BANK_ACCOUNT_REMOVE_SUCCESS"), data: {} }, res);
    }
    catch (error) {
        logger.error(req.logAction, "Bank Account remove error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Bank Account controller";
        return utils.sendErrorResponse(error, res);
    }
}