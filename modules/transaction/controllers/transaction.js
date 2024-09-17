'use strict'
const utils = require('../../../utils/globals');
const transactionService = require('../services/transaction');
const orderService = require('../../order/services/order');
const userService = require('../../users/services/user');
const logger = require('../../../config/logger');
const STRIPE = require('../../../lib/stripe');
const { getPaymentIntentChargeId } = require('../../../lib/stripe');
const Crypto = require('crypto');

const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);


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
            productName: order?.product?.categoryId?.name,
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

// exports.webhookForPay = async (req, res) => {
//     try {
//         let event = req.body;
//         // console.log("webhook call for the event ==================>>>", event);
//         switch (event.type) {

//             case 'checkout.session.completed':
//                 const checkoutSessionCompleted = event.data.object;

//                 // Log the entire event data
//                 // console.log("Checkout Session Completed event data: ", JSON.stringify(checkoutSessionCompleted, null, 2));

//                 // Expand the payment intent to include charge details
//                 const paymentIntent = await stripe.paymentIntents.retrieve(checkoutSessionCompleted.payment_intent, {
//                     expand: ['charges.data.balance_transaction']
//                 });

//                 const chargeId = paymentIntent.charges.data[0]?.id;

//                 // Update the subscription in the subscription service
//                 await transactionService.findAndUpdate({
//                     stripeSessionId: checkoutSessionCompleted?.id
//                 }, {
//                     $set: {
//                         stripePaymentIntentId: checkoutSessionCompleted?.payment_intent,
//                         stripeChargeId: chargeId,
//                         status: checkoutSessionCompleted?.payment_status === "paid" ? "success" : "failed",
//                         transactionType: 'orderPay'
//                     }
//                 });

//                 // Fetch the Order based on the stripeSessionId or customer ID
//                 const orderRecord = await transactionService.findOne({
//                     stripeSessionId: checkoutSessionCompleted?.id
//                 });
//                 // console.log("from webhook using stripeSessionId I am finding order==========>>>", orderRecord);

//                 if (orderRecord && orderRecord.orderId) {
//                     // Update the user model with the subscription details
//                     await orderService.findAndUpdate({
//                         _id: orderRecord.orderId
//                     }, {
//                         $set: {
//                             // buyerAddress: checkoutSessionCompleted?.shipping_details?.address,
//                             confirmedAt: Date.now(),
//                             status: 'confirmed'
//                         }
//                     });
//                 }
//                 break;

//             case 'charge.succeeded':
//                 const chargeSucceeded = event.data.object;
//                 console.log(`Charge succeeded for charge ID: ${chargeSucceeded.id}`);

//                 // Update the transaction with the stripeChargeId
//                 await transactionService.findAndUpdate({
//                     stripePaymentIntentId: chargeSucceeded.payment_intent
//                 }, {
//                     $set: {
//                         stripeChargeId: chargeSucceeded.id,
//                         status: 'success'
//                     }
//                 });
//                 break;

//             case 'payment_intent.succeeded':
//                 const paymentIntentSucceeded = event.data.object;
//                 const chargeSucceededId = paymentIntentSucceeded.charges.data[0]?.id;

//                 await transactionService.findAndUpdate({
//                     stripePaymentIntentId: paymentIntentSucceeded.id
//                 }, {
//                     $set: {
//                         stripeChargeId: chargeSucceededId,
//                         status: 'success'
//                     }
//                 });
//                 break;

//             case 'checkout.session.expired':
//                 const checkoutSessionExpired = event.data.object;
//                 console.log("checkoutSessionExpired ====>", checkoutSessionExpired);
//                 await transactionService.findAndUpdate({
//                     stripeSessionId: checkoutSessionExpired.id,
//                 }, {
//                     $set: {
//                         status: "failed",
//                     }
//                 });
//                 break;

//             case 'checkout.session.async_payment_failed':
//                 const session = event.data.object;
//                 console.log(`Payment failed for session ID: ${session.id}`);

//                 await transactionService.findAndUpdate({
//                     stripeSessionId: session.id
//                 }, {
//                     $set: {
//                         status: "failed"
//                     }
//                 });
//                 break;

//             case 'charge.failed':
//                 const chargeFailed = event.data.object;
//                 console.log(`Charge failed: ${chargeFailed.id}, Reason: ${chargeFailed.failure_message}`);

//                 await transactionService.findAndUpdate({
//                     stripeSessionId: chargeFailed.payment_intent
//                 }, {
//                     $set: {
//                         status: 'failed'
//                     }
//                 });
//                 break;

//             case 'payment_intent.payment_failed':
//                 const paymentIntentFailed = event.data.object;
//                 console.log(`Payment Intent failed: ${paymentIntentFailed.id}, Reason: ${paymentIntentFailed.last_payment_error?.message}`);

//                 await transactionService.findAndUpdate({
//                     stripeSessionId: paymentIntentFailed.id
//                 }, {
//                     $set: {
//                         status: 'failed'
//                     }
//                 });
//                 break;

//             default:
//                 console.log(`Unhandled event type ${event.type}`, event?.data?.object);
//         }

//         return utils.sendSuccessResponse({ message: __("TRANSACTION_UPDATE_SUCCESS"), data: event }, res);
//     } catch (error) {
//         console.log("webhook error", error);
//         return utils.sendErrorResponse(error, res);
//     }
// }

exports.webhookForPay = async (req, res) => {
    try {
        let event = req.body;

        // Check if event.data exists and object contains the necessary fields
        if (event?.data?.object) {
            switch (event.type) {
                case 'checkout.session.completed':
                    const checkoutSessionCompleted = event.data.object;

                    // Expand the payment intent to include charge details
                    const paymentIntent = await stripe.paymentIntents.retrieve(checkoutSessionCompleted.payment_intent, {
                        expand: ['charges.data.balance_transaction']
                    });

                    const chargeId = paymentIntent.charges.data[0]?.id;

                    // Update transaction with stripeChargeId
                    await transactionService.findAndUpdate({
                        stripeSessionId: checkoutSessionCompleted.id
                    }, {
                        $set: {
                            stripePaymentIntentId: checkoutSessionCompleted.payment_intent,
                            stripeChargeId: chargeId,
                            status: 'success',
                            transactionType: 'orderPay'
                        }
                    });

                    const orderRecord = await transactionService.findOne({
                        stripeSessionId: checkoutSessionCompleted.id
                    });

                    if (orderRecord && orderRecord.orderId) {
                        await orderService.findAndUpdate({
                            _id: orderRecord.orderId
                        }, {
                            $set: {
                                confirmedAt: Date.now(),
                                status: 'confirmed'
                            }
                        });
                    }
                    break;

                case 'charge.succeeded':
                    const charge = event.data.object;

                    await transactionService.findAndUpdate({
                        stripePaymentIntentId: charge.payment_intent
                    }, {
                        $set: {
                            stripeChargeId: charge.id,
                            status: 'success'
                        }
                    });
                    break;

                case 'payment_intent.succeeded':
                    const paymentIntentSucceeded = event.data.object;
                    const chargeSucceededId = paymentIntentSucceeded.charges.data[0]?.id;

                    await transactionService.findAndUpdate({
                        stripePaymentIntentId: paymentIntentSucceeded.id
                    }, {
                        $set: {
                            stripeChargeId: chargeSucceededId,
                            status: 'success'
                        }
                    });
                    break;

                default:
                    console.log(`Unhandled event type ${event.type}`, event?.data?.object);
            }
        } else {
            console.error('Received malformed event data');
        }

        return utils.sendSuccessResponse({ message: __("TRANSACTION_UPDATE_SUCCESS"), data: event }, res);
    } catch (error) {
        console.error("webhook error", error);
        return utils.sendErrorResponse(error, res);
    }
};


exports.buyerOwnTransactionList = async (req, res) => {
    try {
        let data = req.body;
        const pageSize = data.limit || 10;
        const sortByField = data.orderBy || "createdAt";
        const sortOrder = parseInt(data.order) || -1;
        const pageNo = parseInt(data.pageNo) || 1;
        let query = {};

        // Ensure to filter TransactionHistory by the specific User's ID
        query.userId = req.buyer._id;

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