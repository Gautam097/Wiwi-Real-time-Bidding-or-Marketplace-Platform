'use strict'
const utils = require('../../../utils/globals');
const withdrawalService = require('../services/withdrawalRequest');
const userService = require('../../users/services/user');
const orderService = require('../../order/services/order');
const logger = require('../../../config/logger');
const { createRefund } = require('../../../lib/stripe');
const orderService = require('../../order/services/order');
const transactionService = require('../../transaction/services/transaction');

exports.createWithdrawalRequest = async (req, res) => {
    try {
        const data = req.body;
        const user = await userService.findOne({ _id: req.seller._id });

        if (!user) {
            return utils.sendErrorResponse({ message: __("USER_DOES_NOT_EXIST"), data: {} }, res);
        }

        const prevBalance = user.walletBalance;
        if (data.amount > prevBalance) {
            return utils.sendErrorResponse({ message: __("INFSUFFICIENT_BALANCE"), data: {} }, res);
        }

        const newBalance = prevBalance - data.amount;

        const transaction = await withdrawalService.createOne({
            user: req.seller._id,
            transactionId: utils.generateUUID(),
            amount: data.amount,
            currency: data.currency || 'USD',
            currencySymbol: data.currencySymbol || '$',
            details: data.details,
            type: 'withdrawal',
            prevBalance,
            newBalance,
            status: 'PENDING',
        });

        updateUserWallet = await userService.findAndUpdate({ _id: req.seller._id }, {
            $set: {
                walletBalance: newBalance,
            }
        })

        console.log("user wallet is also updated when withdrawal request is created ============>>>>>", updateUserWallet);

        return utils.sendSuccessResponse({ message: __("WITHDRAWAL_REQUEST_CREATED"), data: transaction }, res);

    }
    catch (error) {
        logger.error(req.logAction, "WithDrawal Request Creation error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Wallet Transaction controller";
        return utils.sendErrorResponse(error, res);
    }
}

exports.updateWithDrawalRequest = async (req, res) => {
    try {
        const data = req.body;

        // Check if the status is valid
        if (!['APPROVED', 'REJECTED'].includes(data.status)) {
            return utils.sendErrorResponse({ message: __("INVALID_STATUS"), data: {} }, res);
        }

        // Fetch the transaction data
        const transactionData = await withdrawalService.findOne({ _id: req.params._id });

        if (!transactionData) {
            return utils.sendErrorResponse({ message: __("WITHDRAWAL_REQUEST_NOT_FOUND"), data: {} }, res);
        }

        if (transactionData.type === 'WITHDRAWAL') {
            // Prepare the update object
            const updateObj = { status: data.status };  // Use data.status

            if (data.status === 'APPROVED') {
                updateObj.type = 'deposit';  // Change type to deposit for approved withdrawals
            } else if (data.status === 'REJECTED') {
                updateObj.type = 'withdrawal';
            }

            // Update the transaction status
            const updatedTransaction = await withdrawalService.findAndUpdate(
                { _id: transactionData._id },
                { $set: updateObj }
            );

            if (updatedTransaction && data.status === 'REJECTED') {  // Corrected to use data.status
                const withdrawAmount = updatedTransaction.amount;

                // Fetch the user data
                const userData = await userService.findOne({ _id: updatedTransaction.user });
                const userCurrentBalance = userData.walletBalance;

                const updatedBalance = userCurrentBalance + withdrawAmount;

                // Update the user's wallet balance
                await userService.findAndUpdate(
                    { _id: updatedTransaction.user },
                    { $set: { walletBalance: updatedBalance } }
                );
            }

        } else if (transactionData.type === 'REFUND') {
            const transaction = await transactionService.findOne({ orderId: transactionData.order });

            if (!transaction) {
                return utils.sendErrorResponse({ message: __("TRANSACTION_NOT_FOUND") }, res);
            }

            // Set up refund data
            const refundData = {
                chargeId: transaction.stripeChargeId,  // Corrected to chargeId
                amount: transaction.amountPay,  // Use transaction amount
                reason: data.reason || 'Order not fulfilled due to some inconvenience',  // Default reason if none provided
            };

            // Call the createRefund function
            const refundCreation = await createRefund(refundData);

            if (refundCreation) {
                return utils.sendSuccessResponse({ message: __("REFUND_APPROVED_SUCCESSFULLY"), data: refundCreation }, res);
            }
        }

        // Final success message for withdrawal status update
        const successMessage = data.status === 'APPROVED'
            ? __("WITHDRAWAL_REQUEST_APPROVED_SUCCESSFULLY")
            : __("WITHDRAWAL_REQUEST_REJECTED_SUCCESSFULLY");

        return utils.sendSuccessResponse({ message: successMessage, data: updatedTransaction }, res);

    } catch (error) {
        logger.error(req.logAction, "Withdrawal Request Update error", "ERROR: " + error.message, "STACK: " + error.stack);
        error.error_description = "Wallet Transaction controller";
        return utils.sendErrorResponse(error, res);
    }
};

exports.withDrawRequestList = async (req, res) => {
    try {
        let data = req.body;
        const pageSize = data.limit || 10;
        const sortByField = data.orderBy || "createdAt";
        const sortOrder = data.order || -1;
        const pageNo = data.pageNo || 1;

        let obj = {};

        if (data.fieldName && data.fieldValue) {
            obj[data.fieldName] = { $regex: data.fieldValue || '', $options: 'i' };
        }

        if (data.search) {
            data.search = data.search.trim();
            obj['$or'] = [
                { status: { $regex: data.search, $options: 'i' } },
                { type: { $regex: data.search, $options: 'i' } }
            ];
        }

        if (data.status) {
            obj.status = data.status;
        }

        if (data.type) {
            obj.type = data.type;
        } else if (!data.type && !data.search) {
            obj.type = { $in: ['deposit', 'expenditure', 'earning'] };
        }

        // Log the query object to debug
        // console.log('Query Object:', JSON.stringify(obj, null, 2));

        const count = await withdrawalService.countData(obj);

        const aggregateList = await withdrawalService.aggregateList(obj, sortByField, sortOrder, pageNo, pageSize);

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