const paypalService = require('../services/paypalService');
const orderService = require('../services/orderService');
const walletTransactionService = require('../services/walletTransactionService');
const Card = require('../models/cardModel');
const utils = require('../utils');
const logger = require('../logger');

exports.createPayment = async (req, res) => {
    try {
        const { amount, currency } = req.body;
        const order = await paypalService.createOrder(amount, currency);
        return utils.sendSuccessResponse({ orderID: order.id }, res);
    } catch (error) {
        logger.error("Error creating PayPal order", error);
        return utils.sendErrorResponse({ message: "Failed to create payment", error: error.message }, res);
    }
};

exports.capturePayment = async (req, res) => {
    try {
        const { orderID, orderId, fromUser, toUser, amount, currency, type, paymentMethod } = req.body;

        if (paymentMethod === 'paypal') {
            const capture = await paypalService.capturePayment(orderID);
            const transactionId = capture.purchase_units[0].payments.captures[0].id;

            // Create wallet transaction
            const walletTransaction = await walletTransactionService.createOne({
                fromUser,
                toUser,
                order: orderId,
                transactionId,
                amount,
                currency,
                type,
                status: 'completed'
            });

            return utils.sendSuccessResponse({ capture, walletTransaction }, res);
        } else if (paymentMethod === 'card') {
            // Handle card payment
            // Note: Implement card payment handling with your chosen payment gateway

            const transactionId = "generated_transaction_id"; // Replace with actual transaction ID

            const walletTransaction = await walletTransactionService.createOne({
                fromUser,
                toUser,
                order: orderId,
                transactionId,
                amount,
                currency,
                type,
                status: 'completed'
            });

            return utils.sendSuccessResponse({ message: "Payment successful", walletTransaction }, res);
        } else if (paymentMethod === 'wallet') {
            // Handle wallet payment
            const transactionId = "generated_wallet_transaction_id"; // Replace with actual transaction ID

            const walletTransaction = await walletTransactionService.createOne({
                fromUser,
                toUser,
                order: orderId,
                transactionId,
                amount,
                currency,
                type,
                status: 'completed'
            });

            return utils.sendSuccessResponse({ message: "Payment successful", walletTransaction }, res);
        } else {
            return utils.sendErrorResponse({ message: "Invalid payment method" }, res);
        }
    } catch (error) {
        logger.error("Error capturing payment", error);
        return utils.sendErrorResponse({ message: "Failed to capture payment", error: error.message }, res);
    }
};
