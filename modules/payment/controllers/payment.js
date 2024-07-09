const paypalService = require('../services/paypalService');
const orderService = require('../../order/services/order');
const walletTransactionService = require('../services/walletTransaction');
const utils = require('../../../utils/globals');
const logger = require('../../../config/logger');

exports.createPayment = async (req, res) => {
    try {
        const { amount, currency } = req.body;
        const order = await paypalService.createOrder(amount, currency);
        return utils.sendSuccessResponse({ orderID: order.id }, res);
    } catch (error) {
        logger.error(req.logAction, "Error creating PayPal order", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Failed to create payment";
        return utils.sendErrorResponse(error, res);
    }
};

exports.capturePayment = async (req, res) => {
    try {
        const { orderID, orderId, fromUser, toUser, amount, currency, type, paymentMethod, cardId } = req.body;

        let transactionId;
        let transactionStatus = 'completed';

        if (paymentMethod === 'paypal') {
            const capture = await paypalService.capturePayment(orderID);
            if (capture.status !== 'COMPLETED') {
                transactionStatus = 'failed';
                throw new Error('PayPal payment failed');
            }
            transactionId = capture.purchase_units[0].payments.captures[0].id;
        } else if (paymentMethod === 'card') {
            const cardPaymentResult = await paypalService.chargeCard({
                amount,
                currency,
                cardId,
                description: `Payment for order ${orderId}`
            });

            if (cardPaymentResult.status !== 'COMPLETED') {
                transactionStatus = 'failed';

                await walletTransactionService.findAndUpdate({ order: orderId }, { $set: { status: 'failed' } });
                throw new Error('Card payment failed');
            }

            transactionId = cardPaymentResult.id;
        } else if (paymentMethod === 'wallet') {
            transactionId = utils.generateUUID();
        } else {
            throw new Error('Invalid payment method');
        }

        const walletTransaction = await walletTransactionService.createOne({
            fromUser,
            toUser,
            order: orderId,
            transactionId,
            amount,
            currency,
            type,
            status: transactionStatus
        });

        if (transactionStatus === 'failed') {
            // Handle the failed transaction scenario
            await walletTransactionService.findAndUpdate({ order: orderId }, { $set: { status: 'failed' } });
            return utils.sendErrorResponse({ message: "Payment failed", walletTransaction }, res);
        }

        return utils.sendSuccessResponse({ message: "Payment successful", walletTransaction }, res);
    } catch (error) {

        // Update the order status to 'failed'
        await walletTransactionService.findAndUpdate({ _id: req.body.orderId }, { $set: { status: 'failed' } });

        logger.error(req.logAction, "Error capturing payment", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Failed to Capture payment";
        return utils.sendErrorResponse(error, res);
    }
};
