'use strict'
const utils = require('../../../utils/globals');
const transactionService = require('../services/transaction');
const orderService = require('../../order/services/order');
const userService = require('../../users/services/user');
const bidService = require('../../bids/services/bids');
const productService = require('../../products/services/product');
const walletService = require('../../transaction/services/wallet');
const notificationService = require('../../notification/services/notification.js');
const logger = require('../../../config/logger');
const STRIPE = require('../../../lib/stripe');
const Crypto = require('crypto');
const { sendEmailBoth } = require('../../../lib/ses');
const sellerSubscriptionService = require('../../admin/services/sellerSubscription.js');
const subscriptionPlanService = require('../../admin/services/subscriptionPlan.js');
const moment = require('moment');
const { getPaymentIntentChargeId, getSubscriptionChargeId } = require('../../../lib/stripe.js');
const { sendNotification, sendNotificationToAll } = require('../../../lib/notification.js');

exports.proceedToCheckout = async (req, res) => {
    try {
        let data = req.body;
        let order = await orderService.findOneWithDetails({ _id: req.params.orderId });

        if (!order) {
            return utils.sendErrorResponse({ message: __("ORDER_NOT_FOUND !!!"), data: {} }, res);
        }

        // const product = order.product;
        const buyer = order.buyer;

        if (data.userAddress) {
            // Fetch the selected buyer address
            const buyerData = await userService.findOne(
                { _id: buyer._id, "userAddress._id": data.userAddress },
                { "userAddress.$": 1 } // Fetch only the matched address in the userAddress array
            );

            console.log("buyer addres before fetching from array like this ===j>>>>", buyerData);

            const buyerAddress = buyerData?.userAddress?.[0];

            console.log("buyer Address that is selected in proceed to checkout =====>>>", buyerAddress);

            if (!buyerAddress) {
                return utils.sendErrorResponse({ message: "ADDRESS_NOT_FOUND", data: {} }, res);
            }

            let updateOrderAddress = await orderService.findAndUpdate({ _id: order._id }, {
                $set: {
                    buyerAddress: buyerAddress
                }
            });
            console.log("order address updated successfully in proceedToCheckout function in generate link ====>>>", updateOrderAddress)
        }
        // console.log("order in proceed checkout order description ==========>>>>>>", order.product.description);

        const paymentSessionData = {
            successUrl: `https://wiwi-admin.suffescom.dev/completed_payment`,
            cancelUrl: `https://wiwi-admin.suffescom.dev/declined_payment`,
            amount: order.amount,
            productName: order?.product?.categoryId?.name,
            productDescription: order.product.description,
            email: req.buyer.email,
            userId: req.buyer._id
        };

        const session = await STRIPE.createOneTimePaymentSession(paymentSessionData);

        console.log("session ------->", session);
        if (session && session.id && session.object === "checkout.session") {
            let stripePayForOrderData = {
                userId: req.buyer._id,
                orderId: req.params.orderId,
                transactionId: Crypto.randomUUID(),
                amountPay: session.amount_total / 100,
                currency: session.currency,
                description: order.product.description || 'pay for product buy',
                stripeSessionId: session.id,
                transactionType: 'orderPay',
                stripeSessionUrl: session.url,
                customerEmail: session.customer_email,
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
        error.error_description = "Transaction Controller";
        return utils.sendErrorResponse(error, res);
    }
};

exports.updatedProceedToCheckout = async (req, res) => {
    try {
        const data = req.body;
        let bid = await bidService.findOne({ _id: req.params.bidId });

        if (!bid) {
            return utils.sendErrorResponse({ message: __("BID_NOT_FOUND !!!"), data: {} }, res);
        }

        if (bid.status !== 'sent') {
            return utils.sendErrorResponse({ message: __(`YOUR_BID_ALREADY_PROCESSED_AND_STATUS_IS_${bid.status}`), data: {} }, res);

        }

        const paymentSessionData = {
            successUrl: `https://wiwi-admin.suffescom.dev/completed_payment`,
            cancelUrl: `https://wiwi-admin.suffescom.dev/declined_payment`,
            amount: bid.bidAmount,
            productName: bid?.product?.categoryId?.name,
            productDescription: bid.product.description,
            email: req.buyer.email,
            userId: req.buyer._id,
            userAddressId: data.userAddress // Pass the userAddressId explicitly for metadata
        };

        const session = await STRIPE.createOneTimePaymentSession(paymentSessionData);

        console.log("session ------->", session);
        if (session && session.id && session.object === "checkout.session") {
            let stripePayForOrderData = {
                userId: req.buyer._id,
                bidId: req.params.bidId,
                transactionId: Crypto.randomUUID(),
                amountPay: session.amount_total / 100,
                currency: session.currency,
                description: data.description || 'pay for product buy',
                stripeSessionId: session.id,
                transactionType: 'orderPay',
                stripeSessionUrl: session.url,
                customerEmail: session.customer_email,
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
        error.error_description = "Transaction Controller";
        return utils.sendErrorResponse(error, res);
    }
};

exports.webhookForPay = async (req, res) => {
    try {
        let event = req.body;
        console.log("webhook call for the event ==================>>>", event);

        switch (event.type) {

            // case 'checkout.session.completed':
            //     const checkoutSessionCompleted = event.data.object;

            //     // Log the entire event data
            //     // console.log("Checkout Session Completed event data: ", JSON.stringify(checkoutSessionCompleted, null, 2));

            //     // Update the subscription in the subscription service
            //     await transactionService.findAndUpdate({
            //         stripeSessionId: checkoutSessionCompleted?.id
            //     }, {
            //         $set: {
            //             stripePaymentIntentId: checkoutSessionCompleted?.payment_intent,
            //             status: checkoutSessionCompleted?.payment_status === "paid" ? "success" : "failed"
            //         }
            //     });

            //     // Fetch the Order based on the stripeSessionId or customer ID
            //     const orderRecord = await transactionService.findOne({
            //         stripeSessionId: checkoutSessionCompleted?.id
            //     });
            //     // console.log("from webhook using stripeSessionId I am finding order==========>>>", orderRecord);

            //     if (orderRecord && orderRecord.orderId) {
            //         // Update the user model with the subscription details
            //         const orderConfirm = await orderService.findAndUpdate({
            //             _id: orderRecord.orderId
            //         }, {
            //             $set: {
            //                 // buyerAddress: checkoutSessionCompleted?.shipping_details?.address,
            //                 confirmedAt: Date.now(),
            //                 status: 'confirmed'
            //             }
            //         });

            //         if (orderConfirm) {

            //             const seller = await userService.findOne({ _id: orderConfirm?.seller });

            //             // Sending mail to the seller regarding payment Confirmation
            //             const templatePath = path.join(__dirname, '../../../template', 'confirmOrder.html');
            //             const htmlTemplate = readFileSync(templatePath, 'utf-8');
            //             const placeholders = {
            //                 orderId: orderConfirm.orderID,
            //                 sellerName: seller?.name,
            //                 productName: orderConfirm?.product.title,
            //                 amount: orderConfirm.amount,
            //                 status: orderConfirm.status,
            //                 userAddress: orderConfirm.buyerAddress,
            //                 placedAt: orderConfirm.placedAt,
            //                 quantity: orderConfirm.quantity,
            //                 DateofConfirmation: orderConfirm.confirmedAt,
            //             };
            //             const htmlBody = utils.replacePlaceholders(htmlTemplate, placeholders);
            //             const subject = `Order Confirmation for Order ID ${order?.orderID}`;

            //             // Uncomment this block to send email to the Admin
            //             const emailSend = await sendEmailBoth(seller?.email, subject, null, htmlBody);

            //             console.log("Email sending to the seller are done ==========>>>>", emailSend);
            //         }
            //     }
            //     break;

            // updated with new flow session . completed
            case 'checkout.session.completed':
                const checkoutSessionCompleted = event.data.object;

                const paymentType = checkoutSessionCompleted.metadata?.paymentType;
                console.log("payment type in this webhooks are ======>>>", paymentType);

                console.log("checkoutSessionCompleted =====>>>>", checkoutSessionCompleted);
                if (paymentType === "orderPayment") {
                    const transactionUpdated = await transactionService.findAndUpdate({
                        stripeSessionId: checkoutSessionCompleted?.id
                    }, {
                        $set: {
                            stripePaymentIntentId: checkoutSessionCompleted?.payment_intent,
                            status: checkoutSessionCompleted?.payment_status === "paid" ? "success" : "failed"
                        }
                    });

                    console.log("transaction updated ======>>>>>", transactionUpdated);

                    // Access metadata
                    const userAddressId = checkoutSessionCompleted.metadata?.userAddressId;

                    console.log("User Address ID from Metadata:", userAddressId);

                    if (!userAddressId) {
                        console.error("User Address ID is missing in metadata.");
                        return utils.sendErrorResponse({ message: "USER_ADDRESS_ID_NOT_FOUND" }, res);
                    }

                    // Fetch user address or perform necessary actions
                    const buyerData = await userService.findOne(
                        { _id: checkoutSessionCompleted.client_reference_id, "userAddress._id": userAddressId },
                        { "userAddress.$": 1 }
                    );

                    const buyerAddress = buyerData?.userAddress?.[0];

                    if (!buyerAddress) {
                        return utils.sendErrorResponse({ message: "ADDRESS_NOT_FOUND" }, res);
                    }

                    const bid = await bidService.findOne({ _id: transactionUpdated.bidId });

                    const product = bid.product;
                    const buyer = bid.receiver; // Buyer
                    const seller = bid.bidder; // Seller

                    // console.log("prouduct in webhooks =====j>>>", product);
                    // console.log("buyer in webhooks =====j>>>", buyer);
                    // console.log("seller in webhooks =====j>>>", seller);

                    // Create an order
                    const order = await orderService.createOne({
                        orderID: utils.generateRandomOrderID(18),
                        product: product._id,
                        buyer: buyer._id,
                        seller: seller._id,
                        amount: bid.bidAmount,
                        quantity: product.quantity,
                        currency: product.currency,
                        currencySymbol: product.currencySymbol,
                        buyerAddress: buyerAddress,
                        confirmedAt: new Date(),
                        status: "confirmed",
                    });

                    // console.log("order Created success in Webhooks ======>>>>>", order);

                    if (order) {
                        await transactionService.findAndUpdate({ _id: transactionUpdated._id },
                            {
                                $set: {
                                    orderId: order._id
                                }
                            });

                        const bidStatusUpdated = await bidService.findAndUpdate(
                            { _id: bid._id },
                            { $set: { status: 'accepted', order: order._id } }
                        );

                        // Here we need to call a function for emitting to seller
                        const io = req.app.get('socketio');
                        // console.log("io here we get from which is set in app =====>>", io);

                        // Notify bidders whose bids were not accepted
                        if (bidStatusUpdated && bidStatusUpdated.product) {
                            const allBids = bidStatusUpdated.product.bids; // Assuming this is an array of bids
                            const notAcceptedBids = allBids.filter(bid => bid.status === 'sent');

                            console.log("not Accepted bids ===>>>>>", notAcceptedBids);
                            // Update the status of 'sent' bids to 'not_accepted'
                            await Promise.all(
                                notAcceptedBids.map(async (bid) => {
                                    try {
                                        // Update the status of the bid to 'not_accepted'
                                        await bidService.findAndUpdate({ _id: bid._id }, { $set: { status: 'not_accepted' } });

                                        // Emit a message to the bidder about the status change
                                        if (bid.bidder?.socketId) {
                                            io.to(bid.bidder.socketId).emit("bidNotAccepted", "Your bid was not accepted.");
                                            console.log(`Message sent to bidder: ${bid.bidder.name} (${bid.bidder.socketId})`);
                                        } else {
                                            console.warn(`Bidder for bid ID ${bid._id} does not have a valid socketId.`);
                                        }

                                        // Prepare notification tokens for bidders
                                        const tokens = bid.bidder?.firebaseToken ? [bid.bidder.firebaseToken] : [];
                                        if (tokens.length > 0) {
                                            // Send notification to bidders
                                            await sendNotificationToAll(
                                                tokens,
                                                "Bid Not Accepted",
                                                `Your bid has not been accepted for $${bid.bidAmount}.`
                                            );

                                            // If the notification was sent successfully, save it in the database
                                            const notificationCreated = await notificationService.createOne({
                                                user: bid.bidder._id,
                                                title: "Bid Not Accepted",
                                                message: `Your bid has not been accepted for $${bid.bidAmount}.`,
                                                type: 'bidNotAccepted',
                                                product: bid.product._id,
                                                sender: buyer._id, // Assuming the sender is the buyer
                                            });

                                            console.log(
                                                "Notification Data created in Not Accepted bid in Webhook Map ====>>>",
                                                notificationCreated
                                            );

                                            const incrementCount = await utils.incrementUnreadNotificationCount(notificationCreated.user);

                                            console.log("from webhook increment count in user profile are ====>>", incrementCount);
                                        } else {
                                            console.warn(`No valid Firebase token found for bidder ID: ${bid.bidder._id}`);
                                        }
                                    } catch (error) {
                                        console.error(`Error handling bid ID ${bid._id}:`, error);
                                    }
                                })
                            );
                        }

                        io.to(seller.socketId).emit('bidAccepted', {
                            productId: product._id,
                            bidAmount: bid.bidAmount,
                            buyerId: buyer._id,
                            bidId: bid._id,
                            orderId: order.orderID
                        });

                        // Send Notification to the Seller regarding your Bid has Been Accepted
                        await sendNotification(seller.firebaseToken, "Payment Successful", `your Bid has been Accepted for Amount $${bid.bidAmount} and payment Successfully Completed`, {
                            type: "bidAccepted",
                            data: bidStatusUpdated
                        })

                        // Here I have to save Notification data in Database 
                        let notificationCreated = await notificationService.createOne({
                            user: seller._id,
                            title: "Bid Accepted",
                            message: `your Bid has been Accepted for Amount $${bid.bidAmount}`,
                            type: 'bidAccepted',
                            product: product._id,
                            sender: buyer._id,
                            orderId: order._id,
                        });

                        console.log("Notification Data created in Accepted Bid in Webhooks ====>>>", notificationCreated);
                        await utils.incrementUnreadNotificationCount(notificationCreated.user);
                        // Update product availability and notify the seller
                        await productService.findAndUpdate(
                            { _id: product._id },
                            { $set: { buyer: buyer._id, productAvailable: false } }
                        );

                        // console.log("Product which is available are close through webhooks =====>>>>", productClose);

                    }
                }
                else if (paymentType === "subscriptionPayment") {
                    // Update transaction status based on the payment status
                    const transactionUpdate = await transactionService.findAndUpdate({
                        stripeSessionId: checkoutSessionCompleted?.id
                    }, {
                        $set: {
                            stripeSubscriptionId: checkoutSessionCompleted?.subscription,
                            status: checkoutSessionCompleted?.payment_status === "paid" ? "success" : "failed"
                        }
                    });
                    console.log("Transaction updated from subscription webhook ======>>>>>>", transactionUpdate);

                    // Retrieve subscription plan details
                    const subscriptionPlan = await subscriptionPlanService.findOne({ _id: transactionUpdate.subscriptionPlanId });
                    console.log("Subscription plan in webhook ====>>>>", subscriptionPlan);

                    let userLeftBids = await userService.findOne({ _id: transactionUpdate.userId });
                    console.log("when updating subscription payment then user Prev left Bids are ====>>>>", userLeftBids.bidBalance);

                    // Prepare user update data
                    const userUpdateData = {
                        freeTrailDays: subscriptionPlan?.trialCount,
                        bidBalance: ((userLeftBids.bidBalance || 0) + (subscriptionPlan?.totalBidOffer || 0)),
                        isSubscribed: true
                    };

                    // Update user based on transaction
                    const userUpdate = await userService.findAndUpdate({
                        _id: transactionUpdate.userId,
                    }, {
                        $set: userUpdateData
                    });
                    console.log("User updated by subscription payment ========>>>>>", userUpdate);
                }
                else {
                    console.log("Error in payment Type get");
                }
                break;

            case 'charge.succeeded':
                const chargeSucceeded = event.data.object;
                console.log(`Charge succeeded for charge ID: ${chargeSucceeded.billing_details}`);

                // Update the transaction with the stripeChargeId
                await transactionService.findAndUpdateLatest({
                    customerEmail: chargeSucceeded.billing_details.email
                }, {
                    $set: {
                        stripeChargeId: chargeSucceeded.id
                    }
                });
                break;

            case 'customer.subscription.created':
                const customerSubscriptionCreated = event.data.object;
                console.log("customerSubscriptionCreated ====>", customerSubscriptionCreated);
                let transaction = await transactionService.findOneAndPopulate({
                    stripeSubscriptionId: customerSubscriptionCreated.id,
                });
                // console.log("408 transaction ====>", transaction);
                // console.log("409 transaction in subscription create with populate subscriptionPlanId ====>>>", transaction?.subscriptionPlanId);
                // console.log("410 subsciptionPlanId days count in subscription Create webhooks ======>>>", transaction?.subscriptionPlanId?.dayCount);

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
                                sellerId: transaction?.userId,
                                boughtAt: new Date(),
                                expiryAt: new Date(moment().add(
                                    transaction?.subscriptionPlanId?.dayCount
                                    + transaction?.subscriptionPlanId?.trialCount, 'days')
                                    .endOf('day')
                                ),
                                paymentStatus: "success",
                                stripeSubscriptionId: customerSubscriptionCreated.id,
                                status: "active"
                            }
                            console.log("SellerSubscriptionData-------->", sellerSubscriptionData);
                            let sellerSubscription = await sellerSubscriptionService.createOne(sellerSubscriptionData);
                            dataToUpdate.currentPlan = sellerSubscription._id;
                        }
                        else {
                            let sellerSubscriptionData = {
                                subscriptionPlanId: transaction?.subscriptionPlanId?._id,
                                sellerId: transaction?.userId,
                                boughtAt: new Date(),
                                expiryAt: new Date(moment().add(transaction?.subscriptionPlanId?.dayCount, 'days').endOf('day')),
                                paymentStatus: "success",
                                stripeSubscriptionId: customerSubscriptionCreated.id,
                                status: "active"
                            }
                            console.log("Seller stripeSubscription Id SubscriptionData-------->", sellerSubscriptionData);
                            let sellerSubscription = await sellerSubscriptionService.findAndCreate({
                                stripeSubscriptionId: sellerSubscriptionData.stripeSubscriptionId
                            }, sellerSubscriptionData);
                            dataToUpdate.currentPlan = sellerSubscription._id;
                        }
                        console.log("dataToUpdate ------->", dataToUpdate);
                        await userService.findAndUpdate({ _id: seller._id }, { $set: dataToUpdate });

                    }
                    await transactionService.findAndUpdate({
                        _id: transaction._id
                    }, {
                        $set: {
                            startTime: new Date(customerSubscriptionCreated.current_period_start * 1000),
                            endTime: new Date(customerSubscriptionCreated.current_period_end * 1000),
                        }
                    })
                }
                break;

            case 'customer.subscription.updated': {
                const customerSubscriptionUpdated = event.data.object;
                console.log("customerSubscriptionUpdated ====>", customerSubscriptionUpdated);

                if (customerSubscriptionUpdated.cancel_at && customerSubscriptionUpdated.cancel_at_period_end) {
                    // If subscription is cancelled
                    const transaction = await transactionService.findOne({
                        stripeSubscriptionId: customerSubscriptionUpdated.id,
                    });

                    if (transaction) {
                        // Update seller subscription status
                        await sellerSubscriptionService.findAndUpdate(
                            {
                                subscriptionPlanId: transaction?.subscriptionPlanId,
                                sellerId: transaction?.userId,
                                stripeSubscriptionId: customerSubscriptionUpdated.id,
                            },
                            {
                                expiryAt: new Date(customerSubscriptionUpdated.cancel_at * 1000),
                                status: "cancelled",
                                cancelledAt: new Date(),
                            }
                        );

                        // Update user model
                        await userService.updateById(
                            { _id: transaction.userId },
                            {
                                currentPlan: null,
                                isSubscribed: false,
                                bidBalance: 0, // Reset bid balance when User Cancel Their Plan
                            }
                        );
                    }
                } else if (customerSubscriptionUpdated.status === "trialing") {

                    console.log("I just want to check status her when we are upgrade our plan ====>>>", customerSubscriptionUpdated.status);
                    // Subscription is active, fetch details of the updated plan
                    const transaction = await transactionService.findOne({
                        stripeSubscriptionId: customerSubscriptionUpdated.id,
                    });

                    const updatedPlan = await subscriptionPlanService.findOne({
                        stripePriceId: customerSubscriptionUpdated.items.data[0]?.price.id,
                    });

                    if (transaction && updatedPlan) {
                        // Update seller subscription details
                        let sellerUpdated = await sellerSubscriptionService.findAndUpdate(
                            {
                                subscriptionPlanId: transaction?.subscriptionPlanId,
                                sellerId: transaction?.userId,
                                stripeSubscriptionId: customerSubscriptionUpdated.id,
                            },
                            {
                                expiryAt: new Date(customerSubscriptionUpdated.current_period_end * 1000),
                                status: "active",
                            }
                        );

                        console.log("seller subscription updated in customer.subscription.updated ==> 532", sellerUpdated);

                        const remainBids = await userService.findOne({ _id: transaction.userId }) || 0;
                        console.log("our remaining Bids are ===>>>", remainBids);

                        // Update user model
                        let userUpdated = await userService.updateById(
                            { _id: transaction.userId },
                            {
                                currentPlan: updatedPlan._id,
                                isSubscribed: true,
                                freeTrailDays: updatedPlan.trialCount,
                                bidBalance: ((remainBids.bidBalance) + (updatedPlan.totalBidOffer)),
                                trialExpDate: new Date(customerSubscriptionUpdated.current_period_end * 1000),
                            }
                        );

                        console.log("our Seller User Model updated in customer.subscription.updated ==>> 549 ", userUpdated);
                        // Update Transaction Model also
                        let transactionupdated = await transactionService.findAndUpdate({ _id: transaction._id },
                            {
                                subscriptionPlanId: updatedPlan._id,
                                stripeSubscriptionId: customerSubscriptionUpdated.id,
                                amountPay: customerSubscriptionUpdated.plan.amount / 100,
                                startTime: new Date(customerSubscriptionUpdated.current_period_start * 1000),
                                endTime: new Date(customerSubscriptionUpdated.current_period_end * 1000),
                                status: 'success'
                            }
                        );

                        console.log("our existing transaction updated customer.subscription.updated ===>>>> 561 ", transactionupdated);
                    }
                }
                break;
            }

            case 'customer.subscription.deleted':
                const customerSubscriptionDeleted = event.data.object;
                console.log("customerSubscriptionDeleted ====>", customerSubscriptionDeleted);
                let transactionDeleted = await transactionService.findOne({
                    stripeSubscriptionId: customerSubscriptionDeleted.id
                });
                console.log("transactionDeleted ====>", transactionDeleted?._id); // Here I am getting undefined
                if (transactionDeleted) {
                    //update subscription status
                    await sellerSubscriptionService.findAndUpdate({
                        subscriptionPlanId: transactionDeleted?.subscriptionPlanId,
                        sellerId: transactionDeleted?.userId,
                        stripeSubscriptionId: transactionDeleted?.stripeSubscriptionId
                    }, {
                        status: "cancelled",
                        cancelledAt: new Date(),
                        expiryAt: new Date()
                    });

                    // Update user model
                    let updatedUserDeleted = await userService.updateById(
                        { _id: transactionDeleted.userId },
                        {
                            currentPlan: null,
                            isSubscribed: false,
                            bidBalance: 0, // Reset bid balance when User Cancel Their Plan
                            isTrialTaken: false,
                            trialExpDate: null,
                            freeTrailDays: 0,
                        }
                    );

                    console.log("our Seller Subscription Deleted customer.subscription.deleted ====> 596", updatedUserDeleted);
                }
                break;

            case 'customer.subscription.trial_will_end':
                const sellerSubscriptionTrialWillEnd = event.data.object;
                console.log("Seller SubscriptionTrialWillEnd ====>", sellerSubscriptionTrialWillEnd);

                let transactionWillEnd = await transactionService.findOne({
                    stripeSubscriptionId: sellerSubscriptionTrialWillEnd.id
                });
                console.log("transactionWillEnd ====>", transactionWillEnd?._id);
                if (transactionWillEnd) {
                    //notify Seller if needed
                }
                break;

            case 'invoice.paid':
                const sellerInvoicePaid = event.data.object;
                console.log("in invoice paid event data object ====>>>>", sellerInvoicePaid);

                let seller = await userService.findOne({
                    email: sellerInvoicePaid?.customer_email,
                    role: "Seller",
                    status: "active"
                });
                console.log("find seller in invoice paid ====>", seller?._id);
                let sellerSubscriptionPlan = await sellerSubscriptionService.findOne({
                    stripeSubscriptionId: sellerInvoicePaid?.subscription,
                    sellerId: seller?._id,
                });
                console.log("Seller subscription plan id in invoice ====>", sellerSubscriptionPlan?._id);
                let timePeriod = sellerInvoicePaid?.lines?.data?.[0]?.period;
                console.log("timePeriod ====>", timePeriod);
                //create new transaction for invoice
                console.log("amount_paid ====>", sellerInvoicePaid?.amount_paid);

                if (sellerInvoicePaid?.amount_paid > 0) {
                    await transactionService.findAndCreate({
                        stripeSubscriptionId: sellerInvoicePaid.subscription,
                        startTime: new Date(timePeriod?.start * 1000),
                        endTime: new Date(timePeriod?.end * 1000)
                    }, {
                        $set: {
                            userId: seller?._id,
                            subscriptionPlanId: sellerSubscriptionPlan?.subscriptionPlanId,
                            status: "success",
                            stripeSubscriptionId: sellerInvoicePaid?.subscription,
                            transactionId: Crypto.randomUUID(),
                            amountPay: sellerInvoicePaid?.amount_paid / 100,
                            currency: sellerInvoicePaid?.currency,
                            stripeInvoiceId: sellerInvoicePaid.id,
                            stripeChargeId: chargeId || null,
                            startTime: new Date(timePeriod?.start * 1000),
                            endTime: new Date(timePeriod?.end * 1000)
                        }
                    });
                    //update subscription expiry date
                    await sellerSubscriptionService.findAndUpdate({
                        _id: sellerSubscriptionPlan._id
                    }, {
                        expiryAt: new Date(timePeriod?.end * 1000)
                    });
                }
                // else {
                //     //update start and end time in transaction
                //     await findAndUpdate({
                //         stripeSubscriptionId: customerInvoicePaid.subscription,
                //         sellerId: userId?._id,
                //         amount: 0,
                //     }, {
                //         $set: {
                //             startTime: new Date(timePeriod?.start * 1000),
                //             endTime: new Date(timePeriod?.end * 1000)
                //         }
                //     });
                // }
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

            case 'checkout.session.async_payment_failed':
                const session = event.data.object;
                console.log(`Payment failed for session ID: ${session.id}`);

                await transactionService.findAndUpdate({
                    stripeSessionId: session.id
                }, {
                    $set: {
                        status: "failed"
                    }
                });
                break;

            case 'charge.failed':
                const chargeFailed = event.data.object;
                console.log(`Charge failed: ${chargeFailed.id}, Reason: ${chargeFailed.failure_message}`);

                await transactionService.findAndUpdate({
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

                await transactionService.findAndUpdate({
                    stripeSessionId: paymentIntentFailed.id
                }, {
                    $set: {
                        status: 'failed'
                    }
                });
                break;

            case 'charge.refunded': {
                const refundData = event.data.object;

                console.log("refunded data from event charge.refunded =====>>>", refundData);

                // Update transaction or order status to refunded
                const orderUpdated = await transactionService.findAndUpdate(
                    { stripeChargeId: refundData.id },
                    { status: 'refunded' }
                );

                await walletService.findAndUpdate({ transactionId: orderUpdated.transactionId }, { StripeChargeId: refundData.id });

                console.log(`Refund processed for charge ID: ${refundData.id}`);
                break;
            }

            // You can handle other refund-related events here
            case 'charge.refund.updated':
                const refundUpdated = event.data.object;
                // Here I should update walletTransaction model status
                console.log('Refund updated data =====>>>>>', refundUpdated);
                console.log('Refund.updated charge ========>>>>', refundUpdated.charge);
                const transactionUpdate = await transactionService.findAndUpdate({ stripeChargeId: refundUpdated.charge }, { status: 'refunded' });

                console.log("Transaction updated in Charge refund updated ========>>>>", transactionUpdate);

                const walletStatus = await walletService.findAndUpdate({ transactionId: transactionUpdate.transactionId }, {
                    $set: {
                        status: 'APPROVED',
                        StripeRefundId: refundUpdated.id,
                        StripeRefundStatus: refundUpdated.status,
                    }
                });

                console.log("Wallet Status Updated ============>>>>", walletStatus);

                break;

            case 'refund.failed':
                const refundFailed = event.data.object;

                await walletService.findAndUpdate({ StripeChargeId: refundFailed.id }, {
                    status: 'FAILED',
                    StripeRefundStatus: 'failed',
                })

                await transactionService.findAndUpdate({ stripeChargeId: refundFailed.id }, {
                    status: 'failed'
                })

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

        // Exclude transactions with 'pending' or 'failed' status
        query.status = { $nin: ['pending', 'failed'] };

        // Filter by transactionType if provided, otherwise default to 'orderPay'
        query.transactionType = data.transactionType || 'orderPay';

        const transactionHistory = await transactionService.aggregateList(query, sortByField, sortOrder, pageNo, pageSize);

        if (transactionHistory.length === 0) {
            return utils.sendSuccessResponse({ message: __("TRANSACTION_HISTORY_LIST_EMPTY"), data: [], count: 0 }, res);
        }

        return utils.sendSuccessResponse({ message: __("TRANSACTION_HISTORY_LIST_SUCCESS"), data: transactionHistory, count: transactionHistory.length }, res);
    } catch (error) {
        logger.error(req.logAction, "Transaction History list error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Transaction History controller";
        return utils.sendErrorResponse(error, res);
    }
};

exports.detail = async (req, res) => {
    try {
        let transaction = await transactionService.findOne({ _id: req.params._id });

        if (!transaction) {
            return utils.sendErrorResponse({ message: __("TRANSACTION_DOES_NOT_EXIST"), data: {} }, res);
        }

        return utils.sendSuccessResponse({ message: __("TRANSACTION_DETAILS_SUCCESS"), data: transaction }, res);
    }
    catch (error) {
        logger.error(req.logAction, "Transactions detail error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Transactions controller";
        return utils.sendErrorResponse(error, res);
    }
}