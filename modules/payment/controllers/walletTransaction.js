'use strict'
const utils = require('../../../utils/globals');
const walletTransactionService = require('../services/walletTransaction');
const userService = require('../../users/services/user');
const logger = require('../../../config/logger');

exports.createWithdrawalRequest = async (req, res) => {
    try {
        const data = req.body;
        const user = await userService.findOne({_id: req.user._id});

        if(!user){
            return utils.sendErrorResponse({ message: __("USER_DOES_NOT_EXIST"), data: {} }, res);
        }

        const prevBalance = user.walletBalance;
        if(data.amount> prevBalance){
            return utils.sendErrorResponse({ message: __("INFSUFFICIENT_BALANCE"), data: {} }, res);
        }
        
        const newBalance = prevBalance - data.amount;
        const transaction = await walletTransactionService.createOne({
            user: req.user._id,
            transactionId: utils.generateUUID(),
            amount : data.amount,
            currency: data.currency,
            currencySymbol: utils.getCurrencySymbol(currency),
            details: data.details,
            type: 'withdrawal',
            prevBalance,
            newBalance,
            status: 'PENDING',
        });

        return utils.sendSuccessResponse({ message: __("WITHDRAWAL_REQUEST_CREATED"), data: transaction }, res);

    }
    catch (error) {
        logger.error(req.logAction, "WithDrawal Request Creation error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "WalletTransaction controller";
        return utils.sendErrorResponse(error, res);
    }
}

exports.updateWithDrawalRequest = async (req, res) => {
    try {
        // Fetch the transaction data
        const transactionData = await walletTransactionService.findOne({ _id: req.params._id });

        if (!transactionData) {
            return utils.sendErrorResponse({ message: __("WITHDRAWAL_REQUEST_NOT_FOUND"), data: {} }, res);
        }

        // Update the transaction status to 'APPROVED'
        const updatedTransaction = await walletTransactionService.findAndUpdate(
            { _id: transactionData._id },
            { $set: { status: 'APPROVED' } }
        );

        if (updatedTransaction) {
            const withdrawAmount = updatedTransaction.amount;

            // Fetch the user data
            const userData = await userService.findOne({ _id: updatedTransaction.user });
            const userCurrentBalance = userData.walletBalance;

            if (withdrawAmount > userCurrentBalance) {
                return utils.sendErrorResponse({ message: __("INSUFFICIENT_BALANCE"), data: {} }, res);
            }

            const updatedBalance = userCurrentBalance - withdrawAmount;

            // Update the user's wallet balance
            await userService.findAndUpdate(
                { _id: updatedTransaction.user },
                { $set: { walletBalance: updatedBalance } }
            );
        }

        return utils.sendSuccessResponse({ message: __("WITHDRAWAL_REQUEST_APPROVED_SUCCESFULLY"), data: updatedTransaction }, res);
    } catch (error) {
        logger.error(req.logAction, "Withdrawal Request Update error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "WalletTransaction controller";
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
                message: { $regex: data.search || '', $options: 'i' }
            },
            {
                title: { $regex: data.search || '', $options: 'i' }
            }];
        }

        if (data.status) {
            obj.status = data.status;
        }
        if (data.type) {
            obj.type = data.type;
        }
        else if(!data.type){
            obj.type = { $in: ['deposit', 'expenditure', 'earning'] }
        }
        let count = await walletTransactionService.countData(obj);
        let aggregateList = await walletTransactionService.aggregateList(obj, sortByField, sortOrder, pageNo, pageSize);

        if (aggregateList.length == 0) {
            return utils.sendSuccessResponse({ message: __("TRANSACTION_LIST_EMPTY"), data: [], count: 0 }, res);
        }
        return utils.sendSuccessResponse({ message: __("TRANSACTION_LIST_SUCCESS"), data: aggregateList, count: count }, res);
    } catch (error) {
        logger.error(req.logAction, "Transaction list error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "wallet Transaction controller";
        return utils.sendErrorResponse(error, res);
    }
};

exports.detail = async (req, res) => {
    try {
        let walletTransaction = await walletTransactionService.findOne({ _id: req.params._id });

        if (!walletTransaction) {
            return utils.sendErrorResponse({ message: __("TRANSACTION_DOES_NOT_EXIST"), data: {} }, res);
        }

        return utils.sendSuccessResponse({ message: __("TRANSACTION_DETAILS_SUCCESS"), data: order }, res);
    }
    catch (error) {
        logger.error(req.logAction, "Transactions detail error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Transactions controller";
        return utils.sendErrorResponse(error, res);
    }
}
