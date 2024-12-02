'use strict'
const utils = require('../../../utils/globals');
const transactionService = require('../services/transaction');
const orderService = require('../../order/services/order');
const userService = require('../../users/services/user');
const bidService = require('../../bids/services/bids');
const productService = require('../../products/services/product');
const walletService = require('../../transaction/services/wallet');
const logger = require('../../../config/logger');
const STRIPE = require('../../../lib/stripe');
const Crypto = require('crypto');
const { sendEmailBoth } = require('../../../lib/ses')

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

                // Update the subscription in the subscription service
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
                            notAcceptedBids.map(async bid => {
                                await bidService.findAndUpdate({ _id: bid._id }, { $set: { status: 'not_accepted' } });

                                // Emit a message to the bidder about the status change
                                if (bid.bidder?.socketId) {
                                    io.to(bid.bidder.socketId).emit("bidNotAccepted", "Your bid was not accepted.");
                                    console.log(`Message sent to bidder: ${bid.bidder.name} (${bid.bidder.socketId})`);
                                } else {
                                    console.warn(`Bidder for bid ID ${bid._id} does not have a valid socketId.`);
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

                    // Update product availability and notify the seller
                    await productService.findAndUpdate(
                        { _id: product._id },
                        { $set: { buyer: buyer._id, productAvailable: false } }
                    );

                    // console.log("Product which is availabel are close through webhooks =====>>>>", productClose);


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

        // Filter by status
        if (data.status) {
            query.status = data.status;
        }

        if (data.transactionType) {
            query.transactionType = data.transactionType;
        } else {
            query.transactionType = 'orderPay'
        }

        const transactionHistory = await transactionService.aggregateList(query, sortByField, sortOrder, pageNo, pageSize);

        if (transactionHistory.length === 0) {
            return utils.sendSuccessResponse({ message: __("TRANSACTION_HISTORY_LIST_EMPTY"), data: [], count: 0 }, res);
        }

        return utils.sendSuccessResponse({ message: __("TRANSACTION_HISTORY_LIST_SUCCESS"), data: transactionHistory, count: transactionHistory.length }, res);
    } catch (error) {
        logger.error(req.logAction, "Transaction History list error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Transaction Histroy controller";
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