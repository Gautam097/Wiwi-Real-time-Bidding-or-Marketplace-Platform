const paypalService = require('../services/paypalService');
const orderService = require('../../order/services/order');
const userService = require('../../users/services/user');
const walletTransactionService = require('../services/walletTransaction');
const { database } = require('firebase-admin');
const { findAndUpdate } = require('../services/card');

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
        const { orderID, orderId, fromUser, toUser, amount, currency, type } = req.body;
        const capture = await paypalService.capturePayment(orderID);
        // console.log("Capture data from PayPal:", capture);
        const transactionId = capture.purchase_units[0].payments.captures[0].id;

        // Fetch the user's wallet data
        const userWalletData = await userService.findOne({ _id: req.user._id });

        let newBalance;
        if (type === 'credit') {
            newBalance = userWalletData.walletBalance + amount;
        } else if (type === 'debit') {
            newBalance = userWalletData.walletBalance - amount;
        }

        // Update the user's wallet balance
        await userService.findAndUpdate({ _id: req.user._id }, { $set: { walletBalance: newBalance } });
        console.log("Updated Wallet Balance:", newBalance);

        // Create wallet transaction
        const walletTransaction = await walletTransactionService.createOne({
            fromUser,
            toUser,
            order: orderId,
            orderIdGeneratedByPaypal: orderID,
            transactionId,
            amount,
            currency,
            type,
            status: 'completed'
        });

        // Update the receiver's balance if it's a payment
        if (type === 'debit') {
            const receiverWalletData = await userService.findOne({ _id: toUser });
            const receiverNewBalance = receiverWalletData.walletBalance + amount;
            await userService.findAndUpdate({ _id: toUser }, { $set: { walletBalance: receiverNewBalance } });
        }

        return res.status(200).json({ capture, walletTransaction });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: error.message });
    }
};

