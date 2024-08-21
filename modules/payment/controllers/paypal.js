const paypalService = require('../services/paypalService');
const orderService = require('../../order/services/order');
const userService = require('../../users/services/user');
const walletTransactionService = require('../services/walletTransaction');
const Decimal = require('decimal.js');
const utils = require('../../../utils/globals');
const logger = require('../../../config/logger');

// Here I am creating OrderId for payment in paypal 
exports.createPayment = async (req, res) => {
    try {
        const { amount, currency, description } = req.body;

        // Create order with PayPal
        const order = await paypalService.createOrder(amount, currency, description);
        console.log("our order from createPayment controller method ===============>>>>>", order);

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
        return utils.sendSuccessResponse({ message: __("ORDERID_AND_APPROVAL_URL"), data: { orderID: order.id, Approval_url: approvalUrl } }, res);
    } catch (error) {
        logger.error(req.logAction, "Create Payment Error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "payment controller";
        return utils.sendErrorResponse(error, res);
    }
};

// using those orderID I have to made payment in my wallet then for any we do payment from Wallet 

exports.capturePayment = async (req, res) => {
    try {
        const { orderID, orderId, type } = req.body;

        // Verify order details before capture
        const orderDetails = await paypalService.getOrderDetails(orderID);
        if (!orderDetails) {
            return utils.sendErrorResponse({ message: __("INVALID_ORDER_ID") });
        }

        const amount = new Decimal(orderDetails.purchase_units[0].amount.value);
        const currency_code = orderDetails.purchase_units[0].amount.currency_code;

        // Proceed to capture payment
        let capture;
        try {
            capture = await paypalService.capturePayment(orderID);
            console.log("capture data is ==================>>>>",capture);
        } catch (captureError) {
            // Handle capture error
            console.error("Capture Payment Error:", captureError);

            // Check for insufficient funds error
            if (captureError.response && captureError.response.details && captureError.response.details[0].issue === 'INSUFFICIENT_FUNDS') {
                return utils.sendErrorResponse({ message: __("INSUFFICIENT_FUNDS") }, res);
            }

            return utils.sendErrorResponse({ message: __("PAYPAL_CAPTURE_ERROR"), details: captureError.message }, res);
        }

        const transactionId = capture.purchase_units[0].payments.captures[0].id;
        const transaction_status = capture.purchase_units[0].payments.captures[0].status;

        // Fetch the user's wallet data
        const userWalletData = await userService.findOne({ _id: req.user._id });
        const prevBalance = new Decimal(userWalletData.walletBalance);
        let newBalance;

        if (transaction_status === 'COMPLETED') {
            if (type === 'deposit') {
                newBalance = prevBalance.plus(amount);
            }
            // Update the user's wallet balance
            await userService.findAndUpdate({ _id: req.user._id }, { $set: { walletBalance: newBalance } });
            console.log("Updated Wallet Balance:", newBalance);
        } else {
            newBalance = prevBalance; // Balance remains the same if transaction is not completed
        }

        // Create wallet transaction
        const walletTransaction = await walletTransactionService.createOne({
            user: req.user._id,
            order: orderId,
            paypalOrderId: orderID,
            paypalTransactionId: transactionId,
            amount: amount,
            currency: currency_code,
            type,
            status: transaction_status, // status will be 'completed', 'pending', or 'failed'
            prevBalance: prevBalance,
            newBalance: newBalance
        });

        return utils.sendSuccessResponse({ message: __("ORDERID_AND_APPROVAL_URL"), data: { capture: capture, walletTransaction: walletTransaction } }, res);

    } catch (error) {
        logger.error(req.logAction, "Capturing Payment Error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "payment controller";
        return utils.sendErrorResponse(error, res);
    }
};
