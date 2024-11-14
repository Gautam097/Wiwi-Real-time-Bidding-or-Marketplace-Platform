'use strict'
const utils = require('../../../utils/globals');
const bidService = require('../services/bids');
const productService = require('../../products/services/product');
const orderService = require('../../order/services/order');
const userService = require('../../users/services/user');
const logger = require('../../../config/logger');
const { sendBidReceivedNotification, sendBidAcceptedNotification, sendBidRejectedNotification,
    sendBidCancelledNotification } = require('../../notification/services/notificationServices');

exports.sellerCurrentProductList = async (req, res) => {
    try {
        let data = req.body;
        const pageSize = data.limit || 10;
        const sortByField = data.orderBy || "createdAt";
        const sortOrder = parseInt(data.order) || -1;
        const pageNo = parseInt(data.pageNo) || 1;
        let query = {};

        // Ensure to filter products by the specific Seller's ID
        query.bidder = req.seller._id;

        // console.log("our seller id are ===>>", req.seller._id);

        if (data.fieldName && data.fieldValue) {
            query[data.fieldName] = { $regex: data.fieldValue || '', $options: 'i' };
        }

        if (data.search) {
            data.search = data.search.trim();
            query['$or'] = [
                { description: { $regex: data.search || '', $options: 'i' } },
                { details: { $regex: data.search || '', $options: 'i' } },
                { 'category.name': { $regex: data.search || '', $options: 'i' } }
            ];
        }

        if (data.status) {
            query.status = data.status;
        }

        let count = await bidService.countData(query);

        const products = await bidService.aggregateListOwnProductSeller(query, sortByField, sortOrder, pageNo, pageSize);

        if (products.length === 0) {
            return utils.sendSuccessResponse({ message: __("PRODUCT_LIST_EMPTY"), data: [], count: 0 }, res);
        }

        return utils.sendSuccessResponse({ message: __("PRODUCT_LIST_SUCCESS"), data: products, count: count }, res);
    } catch (error) {
        console.log("error in bid listing =====>>>>", error);
        logger.error(req.logAction, "product list error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "product controller";
        return utils.sendErrorResponse(error, res);
    }
};

exports.sellerOwnProductHistory = async (req, res) => {
    try {
        // in history I have to show that product which have order created but only status should be delivered , cancelled
        const sellerId = req.seller._id;

        // Fetch all orders for the buyer
        const orders = await orderService.findWithProducts({ seller: sellerId });

        // console.log("our order are ============>>>>>", orders)

        // Separate orders into past according to status
        const pastOrders = [];

        orders.forEach(order => {
            if (['delivered', 'cancelled'].includes(order.status)) {
                pastOrders.push(order);
            }
        });

        // let count = await orderService.countData(orders);

        // Extract products from orders
        // const pastProducts = pastOrders.map(order => order.product);

        return utils.sendSuccessResponse({ message: __("PRODUCT_LIST_SUCCESS"), data: pastOrders, count: pastOrders.length }, res);

    } catch (error) {
        logger.error(req.logAction, "Past And Current Product list error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Product controller";
        return utils.sendErrorResponse(error, res);
    }
};

// Function for API for Sellers to Place Bids
exports.sellerPlaceBids = async (req, res) => {
    try {
        let data = req.body;

        // Check if the product exists
        const product = await productService.findOne({ _id: data.productId });
        if (!product) {
            return utils.sendErrorResponse({ message: __("PRODUCT_DOES_NOT_EXIST"), data: {} }, res);
        }

        // Check if the seller exists
        const seller = await userService.findOne({ _id: req.seller._id });
        if (!seller) {
            return utils.sendErrorResponse({ message: __("SELLER_NOT_FOUND") }, res);
        }

        const bidAvail = seller?.bidBalance || 0; // Default to 0 if undefined

        // Check if seller has bids available
        if (bidAvail <= 0) {
            return utils.sendErrorResponse({ message: __("YOU_HAVE_NO_MORE_BIDS_AVAILABLE"), data: {} }, res);
        }

        // Check if the product is available for bids
        if (!product?.productAvailable) {
            return utils.sendErrorResponse({ message: __("PRODUCT_NO_MORE_AVAILABLE_FOR_BIDS"), data: {} }, res);
        }

        // Check if the bid has already been placed for this product by this seller
        // commented bcoz seller can update the bid
        // const alreadyPlacedBids = await bidService.findOne({
        //     bidder: req.seller._id,
        //     product: data.productId,
        //     status: 'sent',
        //     bidAmount: data.bidAmount
        // });

        // if (alreadyPlacedBids) {
        //     return utils.sendErrorResponse({ message: __("BID_ALREADY_PLACED"), data: {} }, res);
        // }

        // Place a new bid
        let bid = await bidService.findOne({
            product: data.productId,
            bidder: req.seller._id,
            receiver: product.buyer,
        });
        if (bid) {
            bid.bidAmount = data.bidAmount;
            await bid.save();
        }
        else {
            bid = await bidService.createOne({
                product: data.productId,
                bidder: req.seller._id,
                receiver: product.buyer,
                bidAmount: data.bidAmount
            });

            // Decrease seller's available bids count
            const remainBids = bidAvail - 1;
            await userService.findAndUpdate(
                { _id: req.seller._id },
                { $set: { bidBalance: remainBids } }
            );
            console.log("Bids updated for seller:", remainBids);
        }

        // Determine the new starting bid (minimum of existing startingBid and new bid)
        const minBidAmount = Math.min(data.bidAmount, product.startingBid || data.bidAmount);

        // Update product with new bid, startingBid, and latestBid
        await productService.findAndUpdate(
            { _id: product._id },
            {
                $push: { bids: bid._id },
                startingBid: minBidAmount,
                latestBid: data.bidAmount
            }
        );

        // Send notification to buyer about the new bid
        const buyer = await userService.findOne({ _id: product.buyer });
        if (buyer && buyer.firebaseToken) {
            await sendBidReceivedNotification(buyer.firebaseToken, bid._id, product, data.bidAmount, product.buyer, req.seller._id);
        }

        // Success response for bid placed
        return utils.sendSuccessResponse({ message: __("YOUR_BIDS_PLACED_SUCCESFULLY"), data: bid }, res);

    } catch (error) {
        logger.error(req.logAction, "Error placing bid", "ERROR: " + error.message, "STACK: " + error.stack);
        return utils.sendErrorResponse(error, res);
    }
};

exports.sellerCancelBid = async (req, res) => {
    try {
        const bid = await bidService.findOne({
            _id: req.params._id
        });
        if (!bid) {
            return utils.sendErrorResponse({ message: __("BID_NOT_FOUND"), data: {} }, res);
        }
        let cancelledBid = await bidService.findAndUpdate({
            _id: bid._id
        }, {
            $set: {
                status: 'cancelled'
            }
        });

        const receiverUser = await userService.findOne({ _id: bid.receiver });
        if (receiverUser && receiverUser.firebaseToken) {
            await sendBidCancelledNotification(
                receiverUser.firebaseToken,
                bid?.product?.name,
                receiverUser._id,
                req.seller._id
            );
        }

        const orderRelatedToBid = await orderService.findOne({ _id: bid.orderID });
        if (orderRelatedToBid) {
            await orderService.removeData({ _id: bid.orderID });
        }

        return utils.sendSuccessResponse({
            message: __("BID_CANCELLED_SUCCESFULLY"),
            data: cancelledBid
        }, res);

    } catch (error) {
        logger.error(req.logAction, "Error placing bid", "ERROR: " + error.message, "STACK: " + error.stack);
        return utils.sendErrorResponse(error, res);
    }
};

// API for Buyers to Accept Bids
exports.buyerAcceptBids = async (req, res) => {
    try {
        let data = req.body;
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
            amount: bid.bidAmount || data.amount,
            quantity: product.quantity,
            currency: product.currency,
            currencySymbol: product.currencySymbol,
            buyerAddress: buyer?.userAddress,
            confirmedAt: Date.now()
        });

        if (order) {
            // Update bid status to 'accepted' && orderId in bid
            await bidService.findAndUpdate({ _id: bid._id }, { $set: { status: 'accepted', orderID: order._id } });

            // Update product's buyer
            await productService.findAndUpdate({ _id: product._id }, { $set: { buyer: buyer._id, productAvailable: false } })

            // Fetch the seller's details to send the notification
            const sellerUser = await userService.findOne({ _id: seller._id });
            if (sellerUser && sellerUser.firebaseToken) {
                // Send the notification to the seller
                await sendBidAcceptedNotification(sellerUser.firebaseToken, bid._id, seller._id, buyer._id);
            }

            return utils.sendSuccessResponse({ message: __("BID_ACCEPTED_AND_ORDER_CREATED"), data: order }, res);
        }
        else {
            return utils.sendErrorResponse({ message: __("ERROR_IN_ORDER_CREATE") });
        }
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