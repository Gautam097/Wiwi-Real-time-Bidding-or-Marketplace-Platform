'use strict'
const utils = require('../../../utils/globals');
const walletTransactionService = require('../services/walletTransaction');
const userService = require('../../users/services/user');
const logger = require('../../../config/logger');

exports.createWithdrawalRequest = async (req, res) => {
    try {
        const data = req.body;
        const user = await userService.findOne({ _id: req.user._id });

        if (!user) {
            return utils.sendErrorResponse({ message: __("USER_DOES_NOT_EXIST"), data: {} }, res);
        }

        const prevBalance = user.walletBalance;
        if (data.amount > prevBalance) {
            return utils.sendErrorResponse({ message: __("INFSUFFICIENT_BALANCE"), data: {} }, res);
        }

        const newBalance = prevBalance - data.amount;
        const transaction = await walletTransactionService.createOne({
            user: req.user._id,
            transactionId: utils.generateUUID(),
            amount: data.amount,
            currency: data.currency,
            currencySymbol: utils.getCurrencySymbol(data.currency),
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
        const { status } = req.body;

        // Check if the status is valid
        if (!['APPROVED', 'REJECTED'].includes(status)) {
            return utils.sendErrorResponse({ message: __("INVALID_STATUS"), data: {} }, res);
        }

        // Fetch the transaction data
        const transactionData = await walletTransactionService.findOne({ _id: req.params._id });

        if (!transactionData) {
            return utils.sendErrorResponse({ message: __("WITHDRAWAL_REQUEST_NOT_FOUND"), data: {} }, res);
        }

        // Prepare the update object
        const updateObj = { status };
        if (status === 'APPROVED') {
            updateObj.type = 'deposit';
        } else if (status === 'REJECTED') {
            updateObj.type = 'withdrawal';
        }

        // Update the transaction status
        const updatedTransaction = await walletTransactionService.findAndUpdate(
            { _id: transactionData._id },
            { $set: updateObj }
        );

        if (updatedTransaction && status === 'APPROVED') {
            const withdrawAmount = updatedTransaction.amount;

            // Fetch the user data
            const userData = await userService.findOne({ _id: updatedTransaction.user });
            const userCurrentBalance = userData.walletBalance;

            const updatedBalance = userCurrentBalance - withdrawAmount;

            // Update the user's wallet balance
            await userService.findAndUpdate(
                { _id: updatedTransaction.user },
                { $set: { walletBalance: updatedBalance } }
            );
        }

        const successMessage = status === 'APPROVED'
            ? __("WITHDRAWAL_REQUEST_APPROVED_SUCCESSFULLY")
            : __("WITHDRAWAL_REQUEST_REJECTED_SUCCESSFULLY");

        return utils.sendSuccessResponse({ message: successMessage, data: updatedTransaction }, res);
    } catch (error) {
        logger.error(req.logAction, "Withdrawal Request Update error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "WalletTransaction controller";
        return utils.sendErrorResponse(error, res);
    }
};

exports.list = async (req, res) => {
    try {
        let data = req.body;
        const pageSize = data.limit || 10;
        const sortByField = data.orderBy || "createdAt";
        const sortOrder = data.order || -1;
        const pageNo = data.pageNo || 1;

        let obj = {};

        // Search by specific field and value
        if (data.fieldName && data.fieldValue) {
            obj[data.fieldName] = { $regex: data.fieldValue || '', $options: 'i' };
        }

        // General search across multiple fields
        if (data.search) {
            data.search = data.search.trim();
            obj['$or'] = [
                { status: { $regex: data.search, $options: 'i' } },
                { type: { $regex: data.search, $options: 'i' } }
            ];
        }

        // Filter by status
        if (data.status) {
            obj.status = data.status;
        }

        // Filter by type
        if (data.type) {
            obj.type = data.type;
        } else if (!data.type && !data.search) {
            obj.type = { $in: ['deposit', 'expenditure', 'earning'] };
        }

        // Log the query object to debug
        console.log('Query Object:', JSON.stringify(obj, null, 2));

        // Count the total number of documents matching the query
        const count = await walletTransactionService.countData(obj);

        console.log("Total count of payment history are ===========>>>>",count);

        // Retrieve the list of transactions with pagination and sorting
        const aggregateList = await walletTransactionService.aggregateList(obj, sortByField, sortOrder, pageNo, pageSize);

        console.log('Aggregate List of payment History:===============>>>>', aggregateList);

        if (aggregateList.length === 0) {
            return utils.sendSuccessResponse({ message: __("TRANSACTION_LIST_EMPTY"), data: [], totalcount: 0 }, res);
        }

        return utils.sendSuccessResponse({ message: __("TRANSACTION_LIST_SUCCESS"), data: aggregateList, count: count }, res);
    } catch (error) {
        logger.error(req.logAction, "Transaction list error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "wallet Transaction controller";
        return utils.sendErrorResponse(error, res);
    }
};

//personnelTransactionList

exports.personnelTransactionList = async (req, res) => {
    try {
        let data = req.body;
        const pageSize = data.limit || 10;
        const sortByField = data.orderBy || "createdAt";
        const sortOrder = parseInt(data.order) || -1;
        const pageNo = parseInt(data.pageNo) || 1;
        let query = {};

        // Ensure to filter TransactionHistory by the specific User's ID
        query.user = req.user._id;

        if (data.fieldName && data.fieldValue) {
            query[data.fieldName] = { $regex: data.fieldValue || '', $options: 'i' };
        }

        if (data.search) {
            data.search = data.search.trim();
            query['$or'] = [
                { status: { $regex: data.search, $options: 'i' } },
                { type: { $regex: data.search, $options: 'i' } }
            ];
        }

        // Filter by status
        if (data.status) {
            query.status = data.status;
        }

        // Filter by type
        if (data.type) {
            query.type = data.type;
        } else if (!data.type && !data.search) {
            query.type = { $in: ['deposit', 'expenditure', 'earning'] };
        }

        const transactionHistory = await walletTransactionService.aggregateList(query, sortByField, sortOrder, pageNo, pageSize);

        if (transactionHistory.length === 0) {
            return utils.sendSuccessResponse({ message: __("TRANSACTION_HISTORY_LIST_EMPTY"), data: [], count: 0 }, res);
        }

        return utils.sendSuccessResponse({ message: __("TRANSACTION_HISTORY_LIST_SUCCESS"), data: transactionHistory, count: transactionHistory.length + 1 }, res);
    } catch (error) {
        logger.error(req.logAction, "Transaction History list error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Transaction Histroy controller";
        return utils.sendErrorResponse(error, res);
    }
};

exports.detail = async (req, res) => {
    try {
        let walletTransaction = await walletTransactionService.findOne({ _id: req.params._id });

        if (!walletTransaction) {
            return utils.sendErrorResponse({ message: __("TRANSACTION_DOES_NOT_EXIST"), data: {} }, res);
        }

        return utils.sendSuccessResponse({ message: __("TRANSACTION_DETAILS_SUCCESS"), data: walletTransaction }, res);
    }
    catch (error) {
        logger.error(req.logAction, "Transactions detail error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Transactions controller";
        return utils.sendErrorResponse(error, res);
    }
}
