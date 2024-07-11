const paypalService = require('../services/paypalService');
const orderService = require('../../order/services/order');
const userService = require('../../users/services/user');
const walletTransactionService = require('../services/walletTransaction');
const Decimal = require('decimal.js');
const utils = require('../../../utils/globals');
const logger = require('../../../config/logger');

exports.createPayment = async (req, res) => {
    try {
        const { amount, currency, description } = req.body;

        // Create order with PayPal
        const order = await paypalService.createOrder(amount, currency, description);
        console.log("our order from createPayment controller method ===============>>>>>",order);

        let approvalUrl = '';
        // Find the approval URL in order links
        for (let i = 0; i < order.links.length; i++) {
            if (order.links[i].rel === 'approve') {
                approvalUrl = order.links[i].href;
                break;
            }
        }
        console.log("our approval Url are from createPayment Controller ==========>>>>>", approvalUrl);

        // Return order ID and approval URL
        return res.status(200).json({ orderID: order.id, approval_url: approvalUrl });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: error.message });
    }
};

exports.capturePayment = async (req, res) => {
    try {
        const { orderID, orderId, toUser, type } = req.body;

        // Verify order details before capture
        const orderDetails = await paypalService.getOrderDetails(orderID);

        if (!orderDetails) {
            return res.status(400).json({ error: "Invalid order ID" });
        }

        const amount = new Decimal(orderDetails.purchase_units[0].amount.value);
        const currency_code = orderDetails.purchase_units[0].amount.currency_code;

        // Proceed to capture payment
        const capture = await paypalService.capturePayment(orderID);
        console.log("Capture data from PayPal:", capture);

        const transactionId = capture.purchase_units[0].payments.captures[0].id;

        // Fetch the user's wallet data
        const userWalletData = await userService.findOne({ _id: req.user._id });
        const prevBalance = new Decimal(userWalletData.walletBalance);
        let newBalance;

        if (type === 'credit') {
            newBalance = prevBalance.plus(amount);
        } else if (type === 'debit') {
            newBalance = prevBalance.minus(amount);
        }

        // Update the user's wallet balance
        await userService.findAndUpdate({ _id: req.user._id }, { $set: { walletBalance: newBalance.toString() } });
        console.log("Updated Wallet Balance:", newBalance);

        // Create wallet transaction
        const walletTransaction = await walletTransactionService.createOne({
            fromUser: req.user._id,
            toUser,
            order: orderId,
            orderIdGeneratedByPaypal: orderID,
            transactionId,
            amount: amount.toString(),
            currency: currency_code,
            type,
            status: 'completed',
            prevBalance: prevBalance.toString(),
            newBalance: newBalance.toString()
        });

        // Update the receiver's balance if it's a payment
        if (type === 'debit') {
            const receiverWalletData = await userService.findOne({ _id: toUser });
            const receiverPrevBalance = new Decimal(receiverWalletData.walletBalance);
            const receiverNewBalance = receiverPrevBalance.plus(amount);
            await userService.findAndUpdate({ _id: toUser }, { $set: { walletBalance: receiverNewBalance.toString() } });

            // Optionally, create a wallet transaction for the receiver
            await walletTransactionService.createOne({
                fromUser: req.user._id,
                toUser,
                order: orderId,
                orderIdGeneratedByPaypal: orderID,
                transactionId,
                amount: amount.toString(),
                currency: currency_code,
                type: 'credit',
                status: 'completed',
                prevBalance: receiverPrevBalance.toString(),
                newBalance: receiverNewBalance.toString()
            });
        }

        return res.status(200).json({ capture, walletTransaction });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: error.message });
    }
};

// listing of all transaction 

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
            },
            {
                type: { $regex: data.search || '', $options: 'i' }
            }];
        }

        if (data.status) {
            obj.status = data.status;
        }

        let count = await walletTransactionService.countData(obj);
        let aggregateList = await walletTransactionService.aggregateList(obj, sortByField, sortOrder, pageNo, pageSize);

        if (aggregateList.length == 0) {
            return utils.sendSuccessResponse({ message: __("TRANSACTION_LIST_EMPTY"), data: [], count: 0 }, res);
        }
        return utils.sendSuccessResponse({ message: __("TRANSACTION_LIST_SUCCESS"), data: aggregateList, count: count }, res);
    } catch (error) {
        logger.error(req.logAction, "Transaction list error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Paypal controller";
        return utils.sendErrorResponse(error, res);
    }
};
