'use strict'
const utils = require('../../../utils/globals');
const bidService = require('../services/bids');
const productService = require('../../products/services/product');
const orderService = require('../../order/services/order');
const userService = require('../../users/services/user');
const logger = require('../../../config/logger');
const { sendBidReceivedNotification, sendBidAcceptedNotification, sendBidRejectedNotification } = require('../../notification/services/notificationServices');

// Function for API for Sellers to Place Bids
exports.sellerPlaceBids = async (req, res) => {
    try {
        let data = req.body;

        const seller = await userService.findOne({ _id: req.seller._id });
        if (!seller) {
            return utils.sendErrorResponse({ message: __("SELLER_NOT_FOUND") });
        }

        const bidAvail = seller?.bidBalance;

        if (bidAvail > 0) {
            // then he can place bids
            const alreadyPlacedBids = await bidService.findOne({
                bidder: req.seller._id,
                product: data.productId,
                status: 'sent',
                bidAmount: data.bidAmount
            });

            if (alreadyPlacedBids) {
                return utils.sendErrorResponse({ message: __("BID_ALREADY_PLACED"), data: {} }, res);
            }

            const product = await productService.findOne({ _id: data.productId });

            if (!product) {
                return utils.sendErrorResponse({ message: __("PRODUCT_DOES_NOT_EXIST"), data: {} }, res);
            }

            const bid = await bidService.createOne({
                product: data.productId,
                bidder: req.seller._id,
                receiver: product.buyer,
                bidAmount: data.bidAmount,
            });

            // whenever seller place bids to any product of buyer then we decrease his bidcount
            const remainbids = (bidAvail - 1);
            const bidsUpdated = await userService.findAndUpdate({ _id: req.seller._id }, {
                $set: {
                    bidBalance: remainbids,
                }
            })

            console.log("bids updated in individual user =====>>>>>", bidsUpdated);

            // Determine the new startingBid (minimum bidAmount)
            const minBidAmount = Math.min(data.bidAmount, product.startingBid || data.bidAmount);

            // Update the product's bids array, startingBid, and latestBid fields
            const updatedProductBidders = await productService.findAndUpdate(
                { _id: product._id },
                {
                    $push: { bids: bid._id },
                    startingBid: minBidAmount,
                    latestBid: data.bidAmount
                }
            );

            // console.log("updated product bidder ==========================>", updatedProductBidders);

            // Send notification to the buyer about the new bid
            const buyer = await userService.findOne({ _id: product.buyer });
            if (buyer && buyer.firebaseToken) {
                // Send the notification
                await sendBidReceivedNotification(buyer.firebaseToken, bid._id, product, data.bidAmount, product.buyer, req.seller._id);
            }

            return utils.sendSuccessResponse({ message: __("YOUR_BIDS_PLACED_SUCCESFULLY"), data: bid }, res);

        } else {
            // you have no bids available or buy our plan for bids
            return utils.sendSuccessResponse({ message: __("YOU_HAVE_NO_MORE_BIDS_AVAILABLE"), data: {} }, res);
        }

    }
    catch (error) {
        logger.error(req.logAction, "Category add error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Category controller";
        return utils.sendErrorResponse(error, res);
    }
}

// API for Buyers to Accept Bids
exports.buyerAcceptBids = async (req, res) => {
    try {
        const bid = await bidService.findOneWithPopulateThree({ _id: req.params._id }); //populate('product bidder receiver');

        console.log("our populated bid is ===========>>>>", bid);
        if (!bid) {
            return utils.sendErrorResponse({ message: __("BID_NOT_FOUND"), data: {} }, res);
        }
        if (bid.status !== 'sent') {
            return utils.sendSuccessResponse({ message: __(`YOUR_BIDS_ALREADY_PROCESSED_AND_STATUS_IS_${bid.status}`), data: bid }, res);
        }

        const product = bid.product;
        const buyer = bid.receiver;  // HERE BID.RECEIVER IS BUYER
        const seller = bid.bidder;

        const order = await orderService.createOne({
            orderID: utils.generateRandomOrderID(18),
            product: product._id,
            buyer: buyer._id,
            seller: seller._id,
            amount: bid.bidAmount,
            quantity: product.quantity,
            currency: product.currency,
            currencySymbol: product.currencySymbol,
            buyerAddress: buyer?.userAddress,
            confirmedAt: Date.now()
        });

        // Update bid status to 'accepted' && orderId in bid
        await bidService.findAndUpdate({ _id: bid._id }, { $set: { status: 'accepted', orderID: order._id } });

        // Update product's buyer
        await productService.findAndUpdate({ _id: product._id }, { $set: { buyer: buyer._id } })

        // Fetch the seller's details to send the notification
        const sellerUser = await userService.findOne({ _id: seller._id });
        if (sellerUser && sellerUser.firebaseToken) {
            // Send the notification to the seller
            await sendBidAcceptedNotification(sellerUser.firebaseToken, bid._id, seller._id, buyer._id);
        }

        return utils.sendSuccessResponse({ message: __("BID_ACCEPTED_AND_ORDER_CREATED"), data: order }, res);
    }
    catch (error) {
        logger.error(req.logAction, "Bid Accepting and order Created error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Bids Controllers";
        return utils.sendErrorResponse(error, res);
    }
}

//Function of API for Buyers to Reject Bids
exports.buyerRejectBids = async (req, res) => {
    try {
        const bid = await bidService.findOne(
            {
                _id: req.params._id
            }
        );
        // console.log("our bid is here ===========>>>", bid);

        if (!bid) {
            return utils.sendErrorResponse({ message: __("BID_NOT_FOUND"), data: {} }, res);
        }

        // if (bid.status !== 'sent') {
        //     return utils.sendSuccessResponse({ message: __(`YOUR_BIDS_ALREADY_PROCESSED_AND_STATUS_IS_${bid.status}`), data: bid }, res);
        // }

        const orderRelatedToBid = await orderService.findOne({ _id: bid.orderID });

        if (orderRelatedToBid) {
            await orderService.removeData({ _id: bid.orderID });
            // console.log("order deleted Successfully when rejected by buyer=======>>>>", delOrder);
        }

        await bidService.findAndUpdate({ _id: bid._id }, { $set: { status: 'rejected' } });

        // Fetch the seller's details to send the notification
        const sellerUser = await userService.findOne({ _id: bid.bidder });
        if (sellerUser && sellerUser.firebaseToken) {
            // Send the notification to the seller
            await sendBidRejectedNotification(sellerUser.firebaseToken, bid._id, sellerUser._id, req.buyer._id);
        }

        return utils.sendSuccessResponse({ message: __("BIDS_REJECTED"), data: {} }, res);
    }
    catch (error) {
        logger.error(req.logAction, "Bids Reject error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Bids controller";
        return utils.sendErrorResponse(error, res);
    }
}

exports.list = async (req, res) => {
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

        if (data.search) {
            data.search = data.search.trim();
            obj['$or'] = [{
                status: { $regex: data.search || '', $options: 'i' }
            }];
        }

        if (data.status) {
            obj.status = data.status;
        }

        let count = await bidService.countData(obj);
        let aggregateList = await bidService.aggregateList(obj, sortByField, sortOrder, pageNo, pageSize);


        if (aggregateList.length == 0) {
            return utils.sendSuccessResponse({ message: __("BIDS_LIST_EMPTY"), data: [], count: 0 }, res);
        }
        return utils.sendSuccessResponse({ message: __("BIDS_LIST_SUCCESS"), data: aggregateList, count: count }, res);
    } catch (error) {
        logger.error(req.logAction, "Bids list error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Bids Controller";
        return utils.sendErrorResponse(error, res);
    }
};

exports.detail = async (req, res) => {
    try {
        let bids = await bidService.findOne({ _id: req.params._id });

        if (!bids) {
            return utils.sendErrorResponse({ message: __("BIDS_DOES_NOT_EXIST"), data: {} }, res);
        }
        return utils.sendSuccessResponse({ message: __("BIDS_DETAILS_SUCCESS"), data: bids }, res);
    }
    catch (error) {
        logger.error(req.logAction, "Bids Detail error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Bids Controller";
        return utils.sendErrorResponse(error, res);
    }
}

exports.sellerBidsDetails = async (req, res) => {
    try {
        let sellerbidsDetails = await bidService.find({ bidder: req.params._id });

        if (!sellerbidsDetails) {
            return utils.sendErrorResponse({ message: __("SELLER_BIDS_DOES_NOT_EXIST"), data: {} }, res);
        }
        return utils.sendSuccessResponse({ message: __("SELLER_BIDS_DETAILS_SUCCESS"), data: sellerbidsDetails }, res);
    }
    catch (error) {
        logger.error(req.logAction, "Seller Bids Detail error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Seller Bids Controller";
        return utils.sendErrorResponse(error, res);
    }
}