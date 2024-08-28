const STRIPE = require('../../../lib/stripe');
const userService = require('../../users/services/user');
const orderService = require('../../order/services/order');
const stripeTransactionService = require('../services/stripeTransaction');
const logger = require('../../../config/logger');
const utils = require('../../../utils/globals');
const Crypto = require('crypto');

exports.proceedToCheckout = async (req, res) => {
    try {
        let data = req.body;
        let buyer = await userService.findOne({ _id: req.buyer._id });

        console.log("our auth buyer from proceedToCheckout ==========>>>>", buyer);

        let order = await orderService.findOne({ _id: req.params.orderId });

        if (!order) {
            return utils.sendErrorResponse({ message: __("ORDER_NOT_FOUND !!!"), data: {} }, res);
        }

        console.log("order in proceed checkout ==========>>>>>>", order);

        const paymentSessionData = {
            successUrl: `https://wiwi-admin.suffescom.dev/`,
            cancelUrl: `https://www.google.com/`,
            amount: order.amount,
            productName: order.product.categoryId.name, // Assuming the order contains productName
            productDescription: order.description,
            email: req.buyer.email,
            userId: req.buyer._id,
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
                description: data.description || 'pay for product buy',
                stripeSessionId: session.id,
                stripeSessionUrl: session.url,
                status: "pending"
            };
            // console.log("SubscriptionData =====>", subscriptionData);
            let generatedLink = await stripeTransactionService.createOne(stripePayForOrderData);

            return utils.sendSuccessResponse({ message: __("PAY_LINK_GENERATED_SUCCESS"), data: generatedLink }, res);
        } else {
            return utils.sendErrorResponse({ message: __("PAY_LINK_GENERATED_FAIL") }, res);
        }

    } catch (error) {
        logger.error(req.logAction, "Payment Link Generated error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Stripe Transaction Controller";
        utils.sendErrorResponse(error, res);
    }
};

exports.webhook = async (req, res) => {
    try {
        let event = req.body;
        // console.log("webhook call for the event ==================>>>", event);

        switch (event.type) {
            case 'checkout.session.completed':
                const checkoutSessionCompleted = event.data.object;
                // console.log("webhook checkoutSessionCompleted ------->", checkoutSessionCompleted);
                console.log(" lastPaymentIntentId Stripe  =================>>>>>>", checkoutSessionCompleted?.payment_intent);

                // Update the subscription in the subscription service
                await stripeTransactionService.findAndUpdate({
                    stripeSessionId: checkoutSessionCompleted?.id
                }, {
                    $set: {
                        stripePaymentIntentId: checkoutSessionCompleted?.payment_intent, // Payment Intent ID instead of subscription if you have one time pay for full time access because their is no any subscription for recurring payment.
                        status: checkoutSessionCompleted?.payment_status === "paid" ? "success" : "failed"
                    }
                });

                // Fetch the Order based on the stripeSessionId or customer ID
                const orderRecord = await stripeTransactionService.findOne({
                    stripeSessionId: checkoutSessionCompleted?.id
                });
                console.log("from webhook using stripeSessionId I am finding order==========>>>", orderRecord);

                if (orderRecord && orderRecord.orderId) {
                    // Update the user model with the subscription details
                    const orderUpdated = await orderService.findAndUpdate({
                        _id: orderRecord.orderId
                    }, {
                        $set: {
                            buyerAddress: checkoutSessionCompleted?.shipping,
                            confirmedAt: Date.now(),
                        }
                    });
                    console.log("user updated ====>>", orderUpdated);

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

exports.paymentTransactionList = async (req, res) => {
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

        if (data.status) {
            obj.status = data.status
        }

        let count = await stripeTransactionService.countData(obj);
        let aggregateList = await stripeTransactionService.aggregateList(obj, sortByField, sortOrder, pageNo, pageSize);
        if (aggregateList.length == 0) {
            return utils.sendSuccessResponse({ message: __("TRANSACTION_LIST_EMPTY"), data: [], count: 0 }, res);
        };
        return utils.sendSuccessResponse({ message: __("TRANSACTION_LIST_SUCCESS"), data: aggregateList, count: count }, res);
    }
    catch (error) {
        logger.error(req.logAction, "Transactions list error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "StripeTransaction controller";
        return utils.sendErrorResponse(error, res);
    }
}
