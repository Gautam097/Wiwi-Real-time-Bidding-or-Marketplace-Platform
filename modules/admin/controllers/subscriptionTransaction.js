'use strict'
const transactionService = require('../services/subscriptionTransaction.js');
const utils =require('../../../utils/globals.js');
const userService = require('../../users/services/user.js');
const crypto = require('crypto');
const momemt = require('moment');

exports.subscriptionWebhook = async(req, res) => {
    try {
        let event = req.body;
        switch (event.type) {
            case 'checkout.session.completed':
                const checkoutSessionCompleted = event.data.object;
                console.log("webhook checkoutSessionCompleted ------->", checkoutSessionCompleted);
                await transactionService.findAndUpdate({
                    stripeSessionId: checkoutSessionCompleted?.id
                }, {
                    $set: {
                        stripeSubscriptionId: checkoutSessionCompleted?.subscription,
                        status: checkoutSessionCompleted?.payment_status == "paid" ? "success" : "failed"
                    }
                });
                break;
            case 'checkout.session.expired':
                const checkoutSessionExpired = event.data.object;
                console.log("checkoutSessionExpired ====>", checkoutSessionExpired);
                await transactionService.findAndUpdate({
                    stripeSessionId: checkoutSessionExpired.id,
                }, {
                    $set: {
                        status: "failed",
                    }
                });
                break;
            case 'customer.subscription.created':
                const customerSubscriptionCreated = event.data.object;
                console.log("customerSubscriptionCreated ====>", customerSubscriptionCreated);
                let transaction = await transactionService.findOne({
                    stripeSubscriptionId: customerSubscriptionCreated.id,
                });
                console.log("transaction ====>", transaction);
                if (transaction) {
                    let seller = await userService.findOne({
                        _id: transaction?.userId
                    });
                    if (seller) {
                        let dataToUpdate = {};
                        console.log("Seller ====>", seller?.isTrialTaken);
                        if (!seller.isTrialTaken) {
                            dataToUpdate.isTrialTaken = true;
                            dataToUpdate.trialExpDate = new Date(moment().add(transaction?.subscriptionPlanId?.trialCount, 'days'));

                            let sellerSubscriptionData = {
                                subscriptionPlanId: transaction?.subscriptionPlanId?._id,
                                userId: transaction?.userId,
                                startTime: new Date(),
                                endTime: new Date(moment().add(
                                    transaction?.subscriptionPlanId?.dayCount
                                    + transaction?.subscriptionPlanId?.trialCount, 'days')
                                    .endOf('day')
                                ),
                                paymentStatus: "success",
                                stripeSubscriptionId: customerSubscriptionCreated.id,
                                status: "active"
                            }
                            console.log("coachSubscriptionData-------->", sellerSubscriptionData);
                            let sellerSubscription = await transactionService.createOne(sellerSubscriptionData);
                            dataToUpdate.currentPlan = sellerSubscription._id;
                        }
                        else {
                            let coachSubscriptionData = {
                                subscriptionPlanId: transaction?.subscriptionPlanId?._id,
                                headCoachId: transaction?.headCoachId,
                                boughtAt: new Date(),
                                expiryAt: new Date(moment().add(transaction?.subscriptionPlanId?.dayCount, 'days').endOf('day')),
                                paymentStatus: "success",
                                stripeSubscriptionId: customerSubscriptionCreated.id,
                                status: "active"
                            }
                            console.log("coacstripeSubscriptionIdhSubscriptionData-------->", coachSubscriptionData);
                            let coachSubscription = await _findAndCreate({ 
                                stripeSubscriptionId: coachSubscriptionData.stripeSubscriptionId 
                            }, coachSubscriptionData);
                            dataToUpdate.currentPlan = coachSubscription._id;
                        }
                        console.log("dataToUpdate ------->", dataToUpdate);
                        await _findAndUpdate({ _id: headCoach._id }, { $set: dataToUpdate });

                        //send welcome email
                        // const __filename = fileURLToPath(import.meta.url);
                        // const __dirname = path.dirname(__filename);
                        // const templatePath = path.join(__dirname, '../../../templates', 'welcome.html');
                        // const htmlTemplate = readFileSync(templatePath, 'utf-8');
                        // const placeholders = {
                        //     name: headCoach.name,
                        //     email: headCoach.email,
                        // }
                        // const htmlBody = replacePlaceholders(htmlTemplate, placeholders);
                        // const subject = "Welcome To Iron Blueprint";
                        // await sendEmailBoth(headCoach.email, subject, null, htmlBody);
                    }
                    await findAndUpdate({
                        _id: transaction._id
                    }, {
                        $set: {
                            startTime: new Date(customerSubscriptionCreated.current_period_start * 1000),
                            endTime: new Date(customerSubscriptionCreated.current_period_end * 1000),
                        }
                    })
                }
                break;
            case 'customer.subscription.updated':
                const customerSubscriptionUpdated = event.data.object;
                console.log("customerSubscriptionUpdated ====>", customerSubscriptionUpdated);
                if (customerSubscriptionUpdated.cancel_at && customerSubscriptionUpdated.cancel_at_period_end) {
                    //subscription cancelled and cancelled at cancel_at 
                    let transaction = await findOne({
                        stripeSubscriptionId: customerSubscriptionUpdated.id
                    });
                    //update subscription
                    await __findAndUpdate({
                        subscriptionPlanId: transaction?.subscriptionPlanId,
                        headCoachId: transaction?.headCoachId,
                        stripeSubscriptionId: customerSubscriptionUpdated.id
                    }, {
                        expiryAt: new Date(customerSubscriptionUpdated.cancel_at * 1000),
                        status: "cancelled",
                        cancelledAt: new Date()
                    });
                }
                break;
            case 'customer.subscription.deleted':
                const customerSubscriptionDeleted = event.data.object;
                console.log("customerSubscriptionDeleted ====>", customerSubscriptionDeleted);
                let transactionDeleted = await findOne({
                    stripeSubscriptionId: customerSubscriptionDeleted.id
                });
                console.log("transactionDeleted ====>", transactionDeleted?._id);
                if (transactionDeleted) {
                    //update subscription status
                    await __findAndUpdate({
                        subscriptionPlanId: transactionDeleted?.subscriptionPlanId,
                        headCoachId: transactionDeleted?.headCoachId,
                        stripeSubscriptionId: transactionDeleted?.stripeSubscriptionId
                    }, {
                        status: "cancelled",
                        cancelledAt: new Date(),
                        expiryAt: new Date()
                    });
                }
                break;
            case 'customer.subscription.trial_will_end':
                const customerSubscriptionTrialWillEnd = event.data.object;
                // console.log("customerSubscriptionTrialWillEnd ====>", customerSubscriptionTrialWillEnd);
                let transactionWillEnd = await findOne({
                    stripeSubscriptionId: customerSubscriptionTrialWillEnd.id
                });
                // console.log("transactionWillEnd ====>", transactionWillEnd?._id);
                if (transactionWillEnd) {
                    //notify if needed
                }
                break;
            case 'invoice.paid':
                const customerInvoicePaid = event.data.object;
                console.log("customerInvoicePaid ====>", customerInvoicePaid);
                let headCoach = await _findOne({
                    email: customerInvoicePaid?.customer_email,
                    role: "HEADCOACH",
                    status: "active"
                });
                console.log("headCoach ====>", headCoach?._id);
                let coachSubscriptionPlan = await ___findOne({
                    stripeSubscriptionId: customerInvoicePaid?.subscription,
                    headCoachId: headCoach?._id,
                });
                console.log("coachSubscriptionPlan ====>", coachSubscriptionPlan?._id);
                let timePeriod = customerInvoicePaid?.lines?.data?.[0]?.period;
                console.log("timePeriod ====>", timePeriod);
                //create new transaction for invoice
                console.log("amount_paid ====>", customerInvoicePaid?.amount_paid);
                if (customerInvoicePaid?.amount_paid > 0) {
                    await findAndCreate({
                        stripeSubscriptionId: customerInvoicePaid.subscription,
                        startTime: new Date(timePeriod?.start * 1000),
                        endTime: new Date(timePeriod?.end * 1000)
                    }, {
                        $set: {
                            headCoachId: headCoach?._id,
                            subscriptionPlanId: coachSubscriptionPlan?.subscriptionPlanId,
                            status: "success",
                            stripeSubscriptionId: customerInvoicePaid?.subscription,
                            transactionId: crypto.randomUUID(),
                            amount: customerInvoicePaid?.amount_paid / 100,
                            currency: customerInvoicePaid?.currency,
                            stripeInvoiceId: customerInvoicePaid.id,
                            startTime: new Date(timePeriod?.start * 1000),
                            endTime: new Date(timePeriod?.end * 1000)
                        }
                    });
                    //update subscription expiry date
                    await __findAndUpdate({
                        _id: coachSubscriptionPlan._id
                    }, {
                        expiryAt: new Date(timePeriod?.end * 1000)
                    });
                }
                // else {
                //     //update start and end time in transaction
                //     await findAndUpdate({
                //         stripeSubscriptionId: customerInvoicePaid.subscription,
                //         headCoachId: headCoach?._id,
                //         amount: 0,
                //     }, {
                //         $set: {
                //             startTime: new Date(timePeriod?.start * 1000),
                //             endTime: new Date(timePeriod?.end * 1000)
                //         }
                //     });
                // }
                break;
            default:
                console.log(`Unhandled event type ${event.type}`, event?.data?.object);
        }
        return sendSuccessResponse({ message: __("TRANSACTION_UPDATE_SUCCESS"), data: event }, res);
    }
    catch (error) {
        console.log("webhook error", error);
        return sendErrorResponse(error, res);
    }
}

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