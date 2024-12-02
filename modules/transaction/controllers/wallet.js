'use strict'
const utils = require('../../../utils/globals');
const withdrawalService = require('../services/wallet');
const userService = require('../../users/services/user');
const logger = require('../../../config/logger');
const { createRefund } = require('../../../lib/stripe');
const transactionService = require('../../transaction/services/transaction');

exports.createWithdrawalRequest = async (req, res) => {
    try {
        const data = req.body;

        // Fetch the current wallet balance
        const prevBalance = parseFloat(req.seller.walletBalance.toFixed(2));  // Ensure precision

        if (data.amount > prevBalance) {
            return utils.sendErrorResponse({ message: __("INFSUFFICIENT_BALANCE"), data: {} }, res);
        }

        // Calculate new balance and fix precision
        const newBalance = (prevBalance - data.amount).toFixed(2);  // Ensure 2 decimal places

        // Create the withdrawal request transaction
        const transaction = await withdrawalService.createOne({
            userId: req.seller._id,
            transactionId: utils.generateUUID(),
            amount: parseFloat(data.amount.toFixed(2)),  // Ensure amount precision
            currency: data.currency || 'USD',
            currencySymbol: data.currencySymbol || '$',
            details: data.details,
            type: 'WITHDRAWAL',
            prevBalance: prevBalance,
            newBalance: parseFloat(newBalance),  // Convert back to float for storage
            status: 'PENDING',
        });

        // Update the user's wallet balance
        await userService.findAndUpdate(
            { _id: req.seller._id },
            { $set: { walletBalance: parseFloat(newBalance) } }  // Update with precise new balance
        );

        return utils.sendSuccessResponse({ message: __("WITHDRAWAL_REQUEST_CREATED"), data: transaction }, res);

    } catch (error) {
        logger.error(req.logAction, "WithDrawal Request Creation error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Wallet Transaction controller";
        return utils.sendErrorResponse(error, res);
    }
}


exports.updateWithDrawalRequest = async (req, res) => {
    try {
        const data = req.body;

        // Check if the status is valid
        // if (!['APPROVED', 'REJECTED'].includes(data.status)) {
        //     return utils.sendErrorResponse({ message: __("INVALID_STATUS"), data: {} }, res);
        // }

        // Fetch the transaction data
        const transactionData = await withdrawalService.findOne({ _id: req.params._id });

        if (!transactionData) {
            return utils.sendErrorResponse({ message: __("WITHDRAWAL_REQUEST_NOT_FOUND"), data: {} }, res);
        }

        if (transactionData.type === 'WITHDRAWAL') {
            // Prepare the update object
            const updateObj = { status: data.status };  // Use data.status

            if (data.status === 'APPROVED') {
                updateObj.type = 'DEPOSITED';  // Change type to deposit for approved withdrawals
            } else if (data.status === 'REJECTED') {
                updateObj.type = 'WITHDRAWAL_REJECTED';
            }

            // Update the transaction status
            const updatedTransaction = await withdrawalService.findAndUpdate(
                { _id: transactionData._id },
                { $set: updateObj }
            );

            if (updatedTransaction && data.status === 'REJECTED') {
                const withdrawAmount = updatedTransaction.amount;

                // console.log("withDrawanAmount ==========>>>>>", withdrawAmount);

                // Fetch the user data
                const userData = await userService.findOne({ _id: updatedTransaction.userId });
                const userCurrentBalance = userData.walletBalance;

                // console.log("userCurrentBalance is this when rejected =====>>>>>", userCurrentBalance);

                // Fix floating-point precision using toFixed(2) for 2 decimal places (you can change to 1 or more if needed)
                const updatedBalance = (userCurrentBalance + withdrawAmount).toFixed(2);

                // Update the user's wallet balance
                await userService.findAndUpdate(
                    { _id: updatedTransaction.userId },
                    { $set: { walletBalance: parseFloat(updatedBalance) } }
                );

                const updatedWalletData = await withdrawalService.findAndUpdate(
                    { _id: req.params._id },
                    {
                        $set: {
                            prevBalance: parseFloat(userCurrentBalance.toFixed(2)),
                            newBalance: parseFloat(updatedBalance)
                        }
                    }
                );

                return utils.sendSuccessResponse({ message: __('WITHDRAWAL_REQUEST_REJECTED_SUCCESSFULLY'), data: updatedWalletData }, res);
            }

        } else if (transactionData.type === 'REFUND') {

            const transaction = await transactionService.findOne({ transactionId: transactionData.transactionId });

            if (!transaction) {
                return utils.sendErrorResponse({ message: __("TRANSACTION_NOT_FOUND") }, res);
            }

            // Set up refund data
            const refundData = {
                chargeId: transaction.stripeChargeId,  // Corrected to chargeId
                amount: transaction.amountPay,  // Use transaction amount
            };

            // Call the createRefund function
            const refundCreation = await createRefund(refundData);

            if (refundCreation) {
                return utils.sendSuccessResponse({ message: __("REFUND_APPROVED_SUCCESSFULLY"), data: refundCreation }, res);
            }
        }

        // Final success message for withdrawal status update
        // const successMessage = data.status === 'APPROVED'
        //     ? __("WITHDRAWAL_REQUEST_APPROVED_SUCCESSFULLY")
        //     : __("WITHDRAWAL_REQUEST_REJECTED_SUCCESSFULLY");

        return utils.sendSuccessResponse({ message: __("WITHDRAWAL_REQUEST_APPROVED_SUCCESSFULLY"), data: transactionData }, res);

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
        }
        // else if (!data.type && !data.search) {
        //     obj.type = { $in: ['deposit', 'expenditure', 'earning'] };
        // }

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

exports.sellerTransactionList = async (req, res) => {
    try {
        let data = req.body;
        const pageSize = data.limit || 10;
        const sortByField = data.orderBy || "createdAt";
        const sortOrder = parseInt(data.order) || -1;
        const pageNo = parseInt(data.pageNo) || 1;
        let query = {};

        // Ensure to filter TransactionHistory by the specific User's ID
        query.userId = req.seller._id;

        // If the `data.type` is an array, filter by any of the types
        if (Array.isArray(data.type)) {
            query.type = { $in: data.type };  // Match any of the provided types
        } else if (data.type) {
            query.type = data.type;  // If it's not an array, just match the single value
        }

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

        let count = await withdrawalService.countData(query);

        const transactionHistory = await withdrawalService.aggregateList(query, sortByField, sortOrder, pageNo, pageSize);

        if (transactionHistory.length === 0) {
            return utils.sendSuccessResponse({ message: __("TRANSACTION_HISTORY_LIST_EMPTY"), data: [], count: 0 }, res);
        }

        return utils.sendSuccessResponse({ message: __("TRANSACTION_HISTORY_LIST_SUCCESS"), data: transactionHistory, count: count }, res);
    } catch (error) {
        logger.error(req.logAction, "Transaction History list error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Wallet Transaction Histroy controller";
        return utils.sendErrorResponse(error, res);
    }
}

exports.sellerEarningForAdmin = async (req, res) => {
    try {
        const year = req.body.year || new Date().getFullYear(); // Default to the current year if not provided
        const userId = req.seller._id;  // Seller's userId from middleware

        // Fetch total earnings where type === 'EARNING' for this seller
        let earnings = await withdrawalService.sumOfEarning(userId, 'EARNING');
        let totalEarning = earnings?.[0]?.totalEarning || 0;

        // Fetch today's earnings where type === 'EARNING' for this seller
        let todayEarning = await withdrawalService.todayEarning(userId, 'EARNING');

        // Fetch weekly earnings where type === 'EARNING' for this seller
        let weeklyEarning = await withdrawalService.weeklyEarning(userId, 'EARNING');

        // Fetch monthly earnings for the specified year where type === 'EARNING' for this seller
        let monthlyEarning = await withdrawalService.monthlyEarning(year, userId, 'EARNING');

        // Fetch yearly earnings where type === 'EARNING' for this seller
        let yearlyEarning = await withdrawalService.yearlyEarning(year, userId, 'EARNING');

        // console.log("totalEarning", totalEarning);
        // console.log("only today earning ====>>>", todayEarning);
        // console.log("Weekly Earning of seller =======>>", weeklyEarning);
        // console.log("monthlyEarning", monthlyEarning);
        // console.log("yearlyEarning", yearlyEarning);

        if (totalEarning || todayEarning || weeklyEarning || monthlyEarning || yearlyEarning) {
            return utils.sendSuccessResponse({
                message: __("SELLER_EARNING_DATA_SUCCESS"),
                data: {
                    "totalEarning": totalEarning,
                    "todayEarning": todayEarning,
                    "weeklyEarning": weeklyEarning,
                    "monthlyEarning": monthlyEarning,
                    "yearlyEarning": yearlyEarning
                }
            }, res);
        }

        return utils.sendSuccessResponse({
            message: __("SELLER_EARNING_DATA_NOT_FOUND"),
            data: {}
        }, res);
    }
    catch (error) {
        console.log("Error occurred: ", error);  // Add this for debugging
        logger.error(req.logAction, "Seller Earning list error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Wallet seller Earning controller";
        return utils.sendErrorResponse(error, res);
    }
}

exports.sellerEarning = async (req, res) => {
    try {
        const year = req.body.year || new Date().getFullYear(); // Default to the current year if not provided
        const userId = req.seller._id;  // Seller's userId from middleware

        // Fetch total earnings where type === 'EARNING' for this seller
        let earnings = await withdrawalService.sumOfEarning(userId, 'EARNING');
        let totalEarning = earnings?.[0]?.totalEarning || 0;

        // Fetch today's earnings where type === 'EARNING' for this seller
        let todayEarningArray = await withdrawalService.todayEarning(userId, 'EARNING');
        let todayEarning = todayEarningArray?.[0] || { totalEarning: 0 }; // Convert array to object

        // Fetch weekly earnings where type === 'EARNING' for this seller
        let weeklyEarningArray = await withdrawalService.weeklyEarning(userId, 'EARNING');
        let weeklyEarning = weeklyEarningArray?.[0] || { totalEarning: 0 }; // Convert array to object

        // Fetch monthly earnings for the specified year where type === 'EARNING' for this seller
        let monthlyEarningArray = await withdrawalService.monthlyEarning(year, userId, 'EARNING');
        let currentMonth = new Date().getMonth() + 1; // Get current month (1-indexed)
        let monthlyEarning = monthlyEarningArray.find(entry => entry.month === currentMonth) || { totalAmount: 0, year, month: currentMonth };

        // Fetch yearly earnings where type === 'EARNING' for this seller
        let yearlyEarningArray = await withdrawalService.yearlyEarning(year, userId, 'EARNING');
        let yearlyEarning = yearlyEarningArray?.[0] || { totalAmount: 0, year };

        // Fetch received money
        const receivedMoney = await withdrawalService.receivedMoney(userId);

        // Calculate hold money

        let withDrawalCreation = await withdrawalService.holdMoney(userId);
        const holdMoney = totalEarning - withDrawalCreation;

        return utils.sendSuccessResponse({
            message: __("SELLER_EARNING_DATA_SUCCESS"),
            data: {
                totalEarning,
                todayEarning,
                weeklyEarning,
                monthlyEarning,
                yearlyEarning,
                receivedMoney,
                holdMoney
            }
        }, res);
    } catch (error) {
        console.log("Error occurred: ", error);  // Add this for debugging
        logger.error(req.logAction, "Seller Earning list error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Wallet seller Earning controller";
        return utils.sendErrorResponse(error, res);
    }
};