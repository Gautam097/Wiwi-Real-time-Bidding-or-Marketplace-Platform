'use strict'
const utils = require('../../../utils/globals');
const transactionService = require('../services/transaction');
const userService = require('../../users/services/user');
const bidService = require('../../bids/services/bids');
const orderService = require('../../order/services/order');
const logger = require('../../../config/logger');

exports.transactionList = async (req, res) => {
    try {

    }
    catch (error) {

    }
}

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

        const transactionHistory = await transactionService.aggregateList(query, sortByField, sortOrder, pageNo, pageSize);

        if (transactionHistory.length === 0) {
            return utils.sendSuccessResponse({ message: __("TRANSACTION_HISTORY_LIST_EMPTY"), data: [], count: 0 }, res);
        }

        return utils.sendSuccessResponse({ message: __("TRANSACTION_HISTORY_LIST_SUCCESS"), data: transactionHistory, count: transactionHistory.length + 1 }, res);
    } catch (error) {
        logger.error(req.logAction, "Transaction History list error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Wallet Transaction Histroy controller";
        return utils.sendErrorResponse(error, res);
    }
};

exports.detail = async (req, res) => {
    try {
        let walletTransaction = await transactionService.findOne({ _id: req.params._id });

        if (!walletTransaction) {
            return utils.sendErrorResponse({ message: __("TRANSACTION_DOES_NOT_EXIST"), data: {} }, res);
        }

        return utils.sendSuccessResponse({ message: __("TRANSACTION_DETAILS_SUCCESS"), data: walletTransaction }, res);
    }
    catch (error) {
        logger.error(req.logAction, "Transactions detail error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Wallet Transactions controller";
        return utils.sendErrorResponse(error, res);
    }
}

exports.payWithWallet = async (req, res) => {
    try {
        // Find the bid
        const bid = await bidService.findOne({ _id: req.params._bidID });

        // Check if the bid status is accepted
        if (bid.status !== "accepted") {
            return utils.sendErrorResponse({ message: __("BID_NOT_ACCEPTED"), data: {} }, res);
        }

        // Find the buyer
        const buyer = await userService.findOne({ _id: req.buyer._id });

        // Check if the buyer exists and has sufficient wallet balance
        if (!buyer || buyer.walletBalance < bid.bidAmount) {
            return utils.sendErrorResponse({ message: __("YOU_HAVE_INSUFFICIENT_BALANCE"), data: {} }, res);
        }

        // Calculate the new wallet balance
        const buyerBalance = buyer.walletBalance - bid.bidAmount;

        // Update the buyer's wallet balance and order status
        const [updatedBuyer, updatedOrderStatus] = await Promise.all([
            userService.findAndUpdate({ _id: req.buyer._id }, { $set: { walletBalance: buyerBalance } }),
            orderService.findAndUpdate({ _id: bid.order }, { $set: { status: "confirmed" } })
        ]);

        return utils.sendSuccessResponse({
            message: __("PAYMENT_SUCCESSFUL_ORDER_CONFIRMED"),
            data: {
                buyerBalance: updatedBuyer.walletBalance,
                orderStatus: updatedOrderStatus.status
            }
        }, res);
    } catch (error) {
        logger.error(req.logAction, "PayWith inbuilt wallet Error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Wallet Transactions controller";
        return utils.sendErrorResponse(error, res);
    }
};
