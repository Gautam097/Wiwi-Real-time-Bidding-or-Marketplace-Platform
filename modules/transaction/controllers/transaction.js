'use strict'
const utils = require('../../../utils/globals');
const transactionService = require('../services/transaction');
const orderService = require('../../order/services/order');
const logger = require('../../../config/logger');
const STRIPE = require('../../../lib/stripe');
const Crypto = require('crypto');

exports.transactionList = async (req, res) => {
    try {

    }
    catch (error) {
        logger.error(req.logAction, "Transaction List Error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Transaction Controller";
        return utils.sendErrorResponse(error, res);
    }
}

exports.proceedToCheckout = async (req, res) => {
    try {
        let order = await orderService.findOne({ _id: req.params.orderId });

        if (!order) {
            return utils.sendErrorResponse({ message: __("ORDER_NOT_FOUND !!!"), data: {} }, res);
        }

        // console.log("order in proceed checkout order description ==========>>>>>>", order.product.description);

        const paymentSessionData = {
            successUrl: `https://wiwi-admin.suffescom.dev/`,
            cancelUrl: `https://www.google.com/`,
            amount: order.amount,
            productName: order.product.categoryId.name,
            productDescription: order.product.description,
            email: req.buyer.email,
            userId: req.buyer._id
        };

        const session = await STRIPE.createOneTimePaymentSession(paymentSessionData);

        // console.log("session ------->", session);
        if (session && session.id && session.object === "checkout.session") {
            let stripePayForOrderData = {
                userId: req.buyer._id,
                orderId: req.params.orderId,
                email: req.buyer.email,
                transactionId: Crypto.randomUUID(),
                amountPay: session.amount_total / 100,
                currency: session.currency,
                description: order.product.description || 'pay for product buy',
                stripeSessionId: session.id,
                stripeSessionUrl: session.url,
                status: "pending"
            };
            // console.log("stripePayForOrderData =====>", stripePayForOrderData);
            let generatedLink = await transactionService.createOne(stripePayForOrderData);

            return utils.sendSuccessResponse({ message: __("PAY_LINK_GENERATED_SUCCESS"), data: generatedLink }, res);
        } else {
            return utils.sendErrorResponse({ message: __("PAY_LINK_GENERATED_FAIL") }, res);
        }

    } catch (error) {
        logger.error(req.logAction, "Payment Link Generated error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Stripe Transaction Controller";
        return utils.sendErrorResponse(error, res);
    }
};

exports.webhookForPay = async (req, res) => {
    try {
        let event = req.body;
        // console.log("webhook call for the event ==================>>>", event);

        switch (event.type) {
            case 'checkout.session.completed':
                const checkoutSessionCompleted = event.data.object;

                // Log the entire event data
                console.log("Checkout Session Completed event data: ", JSON.stringify(checkoutSessionCompleted, null, 2));

                // Update the subscription in the subscription service
                await transactionService.findAndUpdate({
                    stripeSessionId: checkoutSessionCompleted?.id
                }, {
                    $set: {
                        stripePaymentIntentId: checkoutSessionCompleted?.payment_intent, // Payment Intent ID instead of subscription if you have one time pay for full time access because their is no any subscription for recurring payment.
                        status: checkoutSessionCompleted?.payment_status === "paid" ? "success" : "failed"
                    }
                });

                // Fetch the Order based on the stripeSessionId or customer ID
                const orderRecord = await transactionService.findOne({
                    stripeSessionId: checkoutSessionCompleted?.id
                });
                // console.log("from webhook using stripeSessionId I am finding order==========>>>", orderRecord);

                if (orderRecord && orderRecord.orderId) {
                    // Update the user model with the subscription details
                    const orderUpdated = await orderService.findAndUpdate({
                        _id: orderRecord.orderId
                    }, {
                        $set: {
                            buyerAddress: checkoutSessionCompleted?.shipping_details?.address,
                            confirmedAt: Date.now(),
                            status: 'confirmed',
                        }
                    });

                    console.log("Order updated ===========>>>>>>", orderUpdated);

                    // // Now update the user's address
                    if (orderRecord && orderRecord.userId) {
                        console.log("our orderUpdated buyerId==========>>>", orderRecord.userId);
                        // Fetch the user
                        const user = await userService.findOne({ _id: orderRecord.userId });

                        console.log("user in webhooks for orderupdate.buyer ===>>>>", user);

                        if (user) {
                            const shippingAddress = checkoutSessionCompleted?.shipping_details?.address;

                            console.log("our shipping which we want to push ==========>>>", shippingAddress);

                            if (shippingAddress) {
                                // Check if the address already exists
                                const addressExists = user.userAddress.some(addr =>
                                    addr.addressLine1 === shippingAddress.line1 &&
                                    addr.addressLine2 === shippingAddress.line2 &&
                                    addr.city === shippingAddress.city &&
                                    addr.state === shippingAddress.state &&
                                    addr.pincode === shippingAddress.postal_code &&
                                    addr.country === shippingAddress.country
                                );

                                if (!addressExists) {
                                    stripeTransactionService
                                    // Add the new address to the user's address array
                                    const newAddress = {
                                        addressLine1: shippingAddress.line1,
                                        addressLine2: shippingAddress.line2,
                                        city: shippingAddress.city,
                                        state: shippingAddress.state,
                                        pincode: shippingAddress.postal_code,
                                        country: shippingAddress.country,
                                        setDefaultAddress: true,  // Optional: set this as the default address
                                    };

                                    // user.userAddress.push(newAddress);

                                    // Update the user's address
                                    await userService.findAndUpdate(
                                        { _id: user._id },
                                        { $push: { userAddress: newAddress } }
                                    );

                                    console.log("User's address updated with new shipping address.");
                                } else {
                                    console.log("Shipping address already exists in the user's address book.");
                                }
                            }
                        }
                    }

                }

                break;

            case 'checkout.session.expired':
                const checkoutSessionExpired = event.data.object;
                console.log("checkoutSessionExpired ====>", checkoutSessionExpired);
                await stripeTransactionService.findAndUpdate({
                    stripeSessionId: checkoutSessionExpired.id,
                }, {
                    $set: {
                        status: "failed",
                    }
                });
                break;

            case 'checkout.session.async_payment_failed':
                const session = event.data.object;
                console.log(`Payment failed for session ID: ${session.id}`);

                await stripeTransactionService.findAndUpdate({
                    stripeSessionId: session.id
                }, {
                    $set: {
                        status: "failed"
                    }
                });
                break;

            case 'invoice.paid':
                const invoicePaid = event.data.object;
                console.log("Webhook invoicePaid:", invoicePaid);

                const subscription = await stripeTransactionService.findOne({
                    stripeInvoiceId: invoicePaid.id
                });

                if (subscription) {
                    const subscriptionData = {
                        userId: subscription.userId,
                        email: subscription.email,
                        amountPay: invoicePaid.amount_paid / 100,
                        transactionId: crypto.randomUUID(),
                        description: 'Pay for Bought Product',
                        currency: invoicePaid.currency,
                        currencySymbol: '$',
                        stripeSessionId: subscription.stripeSessionId,
                        stripeSessionUrl: subscription.url,
                        stripeInvoiceId: invoicePaid.id,
                        status: 'success'
                    };

                    await stripeTransactionService.findAndUpdate({
                        stripeInvoiceId: invoicePaid.id
                    }, {
                        $set: subscriptionData
                    });
                }
                break;

            case 'charge.failed':
                const chargeFailed = event.data.object;
                console.log(`Charge failed: ${chargeFailed.id}, Reason: ${chargeFailed.failure_message}`);

                await stripeTransactionService.findAndUpdate({
                    stripeSessionId: chargeFailed.payment_intent
                }, {
                    $set: {
                        status: 'failed'
                    }
                });
                break;

            case 'payment_intent.payment_failed':
                const paymentIntentFailed = event.data.object;
                console.log(`Payment Intent failed: ${paymentIntentFailed.id}, Reason: ${paymentIntentFailed.last_payment_error?.message}`);

                await stripeTransactionService.findAndUpdate({
                    stripeSessionId: paymentIntentFailed.id
                }, {
                    $set: {
                        status: 'failed'
                    }
                });
                break;

            default:
                console.log(`Unhandled event type ${event.type}`, event?.data?.object);
        }

        return utils.sendSuccessResponse({ message: __("TRANSACTION_UPDATE_SUCCESS"), data: event }, res);
    } catch (error) {
        console.log("webhook error", error);
        return utils.sendErrorResponse(error, res);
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