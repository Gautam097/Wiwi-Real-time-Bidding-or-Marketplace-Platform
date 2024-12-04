'use strict'
const transactionService = require('../services/subscriptionTransaction.js');
const utils = require('../../../utils/globals.js');
const userService = require('../../users/services/user.js');
const sellerSubscriptionService = require('../services/sellerSubscription.js');
const subscriptionPlanService = require('../services/subscriptionPlan.js');
const Crypto = require('crypto');
const moment = require('moment');
const { getPaymentIntentChargeId, getSubscriptionChargeId } = require('../../../lib/stripe.js');

// exports.subscriptionWebhook = async (req, res) => {
//     try {
//         let event = req.body;
//         switch (event.type) {
//             case 'invoice.payment_succeeded':
//                 const invoice = event.data.object;
//                 const amountPaid = invoice.amount_paid / 100;
//                 // Save the amountPaid to your database
//                 console.log(`Invoice payment succeeded: ${amountPaid}`);

//                 await transactionService.findAndUpdate({
//                     stripeSessionId: invoice.id,
//                     amountPay: amountPaid
//                 })
//                 break;

//             case 'checkout.session.completed':
//                 const checkoutSessionCompleted = event.data.object;
//                 console.log("webhook checkoutSessionCompleted ------->", checkoutSessionCompleted);

//                 // Update transaction status based on the payment status
//                 const transactionUpdate = await transactionService.findAndUpdate({
//                     stripeSessionId: checkoutSessionCompleted?.id
//                 }, {
//                     $set: {
//                         stripeSubscriptionId: checkoutSessionCompleted?.subscription,
//                         status: checkoutSessionCompleted?.payment_status === "paid" ? "success" : "failed"
//                     }
//                 });
//                 console.log("Transaction updated from subscription webhook ======>>>>>>", transactionUpdate);

//                 // Retrieve subscription plan details
//                 const subscriptionPlan = await subscriptionPlanService.findOne({ _id: transactionUpdate.subscriptionPlanId });
//                 console.log("Subscription plan in webhook ====>>>>", subscriptionPlan);

//                 // Prepare user update data
//                 const userUpdateData = {
//                     freeTrailDays: subscriptionPlan?.trialCount,
//                     bidBalance: subscriptionPlan?.totalBidOffer || 0,
//                     isSubscribed: true
//                 };

//                 // Update user based on transaction
//                 const userUpdate = await userService.findAndUpdate({
//                     _id: transactionUpdate.userId,
//                 }, {
//                     $set: userUpdateData
//                 });
//                 console.log("User updated by subscription payment ========>>>>>", userUpdate);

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
//             case 'customer.subscription.created':
//                 const customerSubscriptionCreated = event.data.object;
//                 console.log("customerSubscriptionCreated ====>", customerSubscriptionCreated);
//                 let transaction = await transactionService.findOne({
//                     stripeSubscriptionId: customerSubscriptionCreated.id,
//                 });
//                 console.log("transaction ====>", transaction);
//                 if (transaction) {
//                     let seller = await userService.findOne({
//                         _id: transaction?.userId
//                     });
//                     if (seller) {
//                         let dataToUpdate = {};
//                         console.log("Seller ====>", seller?.isTrialTaken);
//                         if (!seller.isTrialTaken) {
//                             dataToUpdate.isTrialTaken = true;
//                             dataToUpdate.trialExpDate = new Date(moment().add(transaction?.subscriptionPlanId?.trialCount, 'days'));

//                             let sellerSubscriptionData = {
//                                 subscriptionPlanId: transaction?.subscriptionPlanId?._id,
//                                 sellerId: transaction?.userId,
//                                 boughtAt: new Date(),
//                                 expiryAt: new Date(moment().add(
//                                     transaction?.subscriptionPlanId?.dayCount
//                                     + transaction?.subscriptionPlanId?.trialCount, 'days')
//                                     .endOf('day')
//                                 ),
//                                 paymentStatus: "success",
//                                 stripeSubscriptionId: customerSubscriptionCreated.id,
//                                 status: "active"
//                             }
//                             console.log("SellerSubscriptionData-------->", sellerSubscriptionData);
//                             let sellerSubscription = await sellerSubscriptionService.createOne(sellerSubscriptionData);
//                             dataToUpdate.currentPlan = sellerSubscription._id;
//                         }
//                         else {
//                             let sellerSubscriptionData = {
//                                 subscriptionPlanId: transaction?.subscriptionPlanId?._id,
//                                 sellerId: transaction?.userId,
//                                 boughtAt: new Date(),
//                                 expiryAt: new Date(moment().add(transaction?.subscriptionPlanId?.dayCount, 'days').endOf('day')),
//                                 paymentStatus: "success",
//                                 stripeSubscriptionId: customerSubscriptionCreated.id,
//                                 status: "active"
//                             }
//                             console.log("Seller stripeSubscription Id SubscriptionData-------->", sellerSubscriptionData);
//                             let sellerSubscription = await sellerSubscriptionService.findAndCreate({
//                                 stripeSubscriptionId: sellerSubscriptionData.stripeSubscriptionId
//                             }, sellerSubscriptionData);
//                             dataToUpdate.currentPlan = sellerSubscription._id;
//                         }
//                         console.log("dataToUpdate ------->", dataToUpdate);
//                         await userService.findAndUpdate({ _id: seller._id }, { $set: dataToUpdate });

//                     }
//                     await transactionService.findAndUpdate({
//                         _id: transaction._id
//                     }, {
//                         $set: {
//                             startTime: new Date(customerSubscriptionCreated.current_period_start * 1000),
//                             endTime: new Date(customerSubscriptionCreated.current_period_end * 1000),
//                         }
//                     })
//                 }
//                 break;
//             case 'customer.subscription.updated':
//                 const customerSubscriptionUpdated = event.data.object;
//                 console.log("customerSubscriptionUpdated ====>", customerSubscriptionUpdated);
//                 if (customerSubscriptionUpdated.cancel_at && customerSubscriptionUpdated.cancel_at_period_end) {
//                     //subscription cancelled and cancelled at cancel_at 
//                     let transaction = await transactionService.findOne({
//                         stripeSubscriptionId: customerSubscriptionUpdated.id
//                     });
//                     //update subscription
//                     await sellerSubscriptionService.findAndUpdate({
//                         subscriptionPlanId: transaction?.subscriptionPlanId,
//                         sellerId: transaction?.userId,
//                         stripeSubscriptionId: customerSubscriptionUpdated.id
//                     }, {
//                         expiryAt: new Date(customerSubscriptionUpdated.cancel_at * 1000),
//                         status: "cancelled",
//                         cancelledAt: new Date()
//                     });
//                 }
//                 break;
//             case 'customer.subscription.deleted':
//                 const customerSubscriptionDeleted = event.data.object;
//                 console.log("customerSubscriptionDeleted ====>", customerSubscriptionDeleted);
//                 let transactionDeleted = await transactionService.findOne({
//                     stripeSubscriptionId: customerSubscriptionDeleted.id
//                 });
//                 console.log("transactionDeleted ====>", transactionDeleted?._id);
//                 if (transactionDeleted) {
//                     //update subscription status
//                     await sellerSubscriptionService.findAndUpdate({
//                         subscriptionPlanId: transactionDeleted?.subscriptionPlanId,
//                         sellerId: transactionDeleted?.userId,
//                         stripeSubscriptionId: transactionDeleted?.stripeSubscriptionId
//                     }, {
//                         status: "cancelled",
//                         cancelledAt: new Date(),
//                         expiryAt: new Date()
//                     });
//                 }
//                 break;
//             case 'customer.subscription.trial_will_end':
//                 const sellerSubscriptionTrialWillEnd = event.data.object;
//                 console.log("Seller SubscriptionTrialWillEnd ====>", sellerSubscriptionTrialWillEnd);

//                 let transactionWillEnd = await transactionService.findOne({
//                     stripeSubscriptionId: sellerSubscriptionTrialWillEnd.id
//                 });
//                 // console.log("transactionWillEnd ====>", transactionWillEnd?._id);
//                 if (transactionWillEnd) {
//                     //notify if needed
//                 }
//                 break;
//             case 'invoice.paid':
//                 const sellerInvoicePaid = event.data.object;
//                 const invoiceId = invoice.id;

//                 // Retrieve the chargeId for the invoice
//                 const chargeId = await getSubscriptionChargeId(invoiceId)
//                     .catch(err => {
//                         console.error("Error fetching chargeId: ", err);
//                     });
//                 console.log("our charge Id ==========>>>>$$$$$$$", chargeId);

//                 console.log("customerInvoicePaid ====>", sellerInvoicePaid);
//                 let seller = await userService.findOne({
//                     email: sellerInvoicePaid?.customer_email,
//                     role: "Seller",
//                     status: "active"
//                 });
//                 console.log("find seller in invoice paid ====>", seller?._id);
//                 let sellerSubscriptionPlan = await sellerSubscriptionService.findOne({
//                     stripeSubscriptionId: sellerInvoicePaid?.subscription,
//                     sellerId: seller?._id,
//                 });
//                 console.log("Seller subscription plan id in invoice ====>", sellerSubscriptionPlan?._id);
//                 let timePeriod = sellerInvoicePaid?.lines?.data?.[0]?.period;
//                 console.log("timePeriod ====>", timePeriod);
//                 //create new transaction for invoice
//                 console.log("amount_paid ====>", sellerInvoicePaid?.amount_paid);

//                 if (sellerInvoicePaid?.amount_paid > 0) {
//                     await transactionService.findAndCreate({
//                         stripeSubscriptionId: sellerInvoicePaid.subscription,
//                         startTime: new Date(timePeriod?.start * 1000),
//                         endTime: new Date(timePeriod?.end * 1000)
//                     }, {
//                         $set: {
//                             userId: seller?._id,
//                             subscriptionPlanId: sellerSubscriptionPlan?.subscriptionPlanId,
//                             status: "success",
//                             stripeSubscriptionId: sellerInvoicePaid?.subscription,
//                             transactionId: Crypto.randomUUID(),
//                             amountPay: sellerInvoicePaid?.amount_paid / 100,
//                             currency: sellerInvoicePaid?.currency,
//                             stripeInvoiceId: sellerInvoicePaid.id,
//                             stripeChargeId: chargeId || null,
//                             startTime: new Date(timePeriod?.start * 1000),
//                             endTime: new Date(timePeriod?.end * 1000)
//                         }
//                     });
//                     //update subscription expiry date
//                     await sellerSubscriptionService.findAndUpdate({
//                         _id: sellerSubscriptionPlan._id
//                     }, {
//                         expiryAt: new Date(timePeriod?.end * 1000)
//                     });
//                 }
//                 // else {
//                 //     //update start and end time in transaction
//                 //     await findAndUpdate({
//                 //         stripeSubscriptionId: customerInvoicePaid.subscription,
//                 //         sellerId: userId?._id,
//                 //         amount: 0,
//                 //     }, {
//                 //         $set: {
//                 //             startTime: new Date(timePeriod?.start * 1000),
//                 //             endTime: new Date(timePeriod?.end * 1000)
//                 //         }
//                 //     });
//                 // }
//                 break;
//             default:
//                 console.log(`Unhandled event type ${event.type}`, event?.data?.object);
//         }
//         return utils.sendSuccessResponse({ message: __("TRANSACTION_UPDATE_SUCCESS"), data: event }, res);
//     }
//     catch (error) {
//         console.log("webhook error", error);
//         return utils.sendErrorResponse(error, res);
//     }
// }

exports.transactionList = async (req, res) => {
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

        let count = await transactionService.countData(obj);
        let aggregateList = await transactionService.aggregateList(obj, sortByField, sortOrder, pageNo, pageSize);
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