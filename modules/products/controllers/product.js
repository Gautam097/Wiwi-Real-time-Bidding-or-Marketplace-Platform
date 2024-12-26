'use strict'
const utils = require('../../../utils/globals');
const service = require('../services/product');
const orderService = require('../../order/services/order');
const userService = require('../../users/services/user');
const rateService = require('../../rate/services/rate');
const logger = require('../../../config/logger');
const mongoose = require('mongoose');

exports.add = async (req, res) => {
    try {
        let data = req.body;

        data.buyer = req.buyer._id;

        // Calculate the price of one quantity and round it to two decimal places
        // const priceofOneQuantity = (data.price / data.quantity).toFixed(2);

        // data.priceEachQuantity = parseFloat(priceofOneQuantity);

        let product = await service.createOne(data);

        return utils.sendSuccessResponse({ message: __("PRODUCT_ADD_SUCCESS"), data: product }, res);
    } catch (error) {
        logger.error(req.logAction, "Product add error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Product controller";
        return utils.sendErrorResponse(error, res);
    }
};

exports.list = async (req, res) => {
    try {
        let data = req.body;
        const pageSize = data.limit || 10;
        const sortByField = data.orderBy || "createdAt";
        const sortOrder = parseInt(data.order) || -1;
        const pageNo = parseInt(data.pageNo) || 1;
        let query = {};

        // Add condition to show only products where productAvailable is true
        query.productAvailable = true;

        if (data.fieldName && data.fieldValue) {
            query[data.fieldName] = { $regex: data.fieldValue || '', $options: 'i' };
        }

        if (data.search) {
            data.search = data.search.trim();
            query['$or'] = [
                { title: { $regex: data.search || '', $options: 'i' } },
                { description: { $regex: data.search || '', $options: 'i' } },
                { details: { $regex: data.search || '', $options: 'i' } },
                { 'category.name': { $regex: data.search || '', $options: 'i' } }
            ];
        }

        if (data.status) {
            query.status = data.status;
        }

        // Convert categoryId values to ObjectId and use $in
        if (Array.isArray(data.categoryId) && data.categoryId.length > 0) {
            query.categoryId = {
                $in: data.categoryId.map(id => new mongoose.mongo.ObjectId(id))
            };
        }

        // console.log("Query: ", JSON.stringify(query));

        let count = await service.countData(query);

        const products = await service.aggregateList(query, sortByField, sortOrder, pageNo, pageSize);

        if (products.length === 0) {
            return utils.sendSuccessResponse({ message: __("PRODUCT_LIST_EMPTY"), data: [], count: 0 }, res);
        }

        return utils.sendSuccessResponse({ message: __("PRODUCT_LIST_SUCCESS"), data: products, count: count }, res);
    } catch (error) {
        logger.error(req.logAction, "product list error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "product controller";
        return utils.sendErrorResponse(error, res);
    }
};

exports.selectedCategoryProduct = async (req, res) => {
    try {
        let data = req.body;
        let userId = req.seller._id;

        // Fetch the user details to get sellerSelectedCategories
        let user = await userService.findOne({ _id: userId });

        if (!user) {
            return utils.sendErrorResponse({ message: __("USER_NOT_FOUND"), data: {} }, res);
        }

        const sellerSelectedCategories = user.sellerSelectedCategories;

        var pageSize = parseInt(data.limit) || 10;
        var sortByField = data.orderBy || "createdAt";
        var sortOrder = parseInt(data.order) || -1;
        var pageNo = parseInt(data.pageNo) || 1;

        let query = {};

        // If sellerSelectedCategories is not empty, filter by categories
        if (sellerSelectedCategories && sellerSelectedCategories.length > 0) {
            // console.log("our sellerSelectedCategories length are =======>>>",sellerSelectedCategories.length);
            query.categoryId = { $in: sellerSelectedCategories };
        }

        // Add condition to show only products where productAvailable is true
        query.productAvailable = true;

        if (data.fieldName && data.fieldValue) {
            query[data.fieldName] = { $regex: data.fieldValue || '', $options: 'i' };
        }

        if (data.search) {
            data.search = data.search.trim();
            query['$or'] = [
                { title: { $regex: data.search || '', $options: 'i' } },
                { description: { $regex: data.search || '', $options: 'i' } },
                { details: { $regex: data.search || '', $options: 'i' } },
                { 'category.name': { $regex: data.search || '', $options: 'i' } }
            ];
        }

        if (data.status) {
            query.status = data.status;
        }

        let count = await service.countData(query);

        let aggregateList = await service.aggregateList(query, sortByField, sortOrder, pageNo, pageSize);

        if (aggregateList.length == 0) {
            return utils.sendSuccessResponse({ message: __("SELECTED_PRODUCT_LIST_EMPTY"), data: [], count: 0 }, res);
        }

        return utils.sendSuccessResponse({ message: __("SELECTED_PRODUCT_LIST_SUCCESS"), data: aggregateList, count: count }, res);
    } catch (error) {
        logger.error(req.logAction, "selectd category Product list error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Product controller";
        return utils.sendErrorResponse(error, res);
    }
};


exports.BuyerCurrentProductList = async (req, res) => {
    try {
        let data = req.body;
        const pageSize = data.limit || 10;
        const sortByField = data.orderBy || "createdAt";
        const sortOrder = parseInt(data.order) || -1;
        const pageNo = parseInt(data.pageNo) || 1;
        let query = {};

        // Ensure to filter products by the specific buyer's ID
        query.buyer = req.buyer._id;

        if (data.fieldName && data.fieldValue) {
            query[data.fieldName] = { $regex: data.fieldValue || '', $options: 'i' };
        }

        if (data.search) {
            data.search = data.search.trim();
            query['$or'] = [
                { title: { $regex: data.search || '', $options: 'i' } },
                { description: { $regex: data.search || '', $options: 'i' } },
                { details: { $regex: data.search || '', $options: 'i' } },
                { 'category.name': { $regex: data.search || '', $options: 'i' } }
            ];
        }

        if (data.status) {
            query.status = data.status;
        }

        let count = await service.countData(query);

        const products = await service.aggregateListOwnProductBuyer(query, sortByField, sortOrder, pageNo, pageSize);

        if (products.length === 0) {
            return utils.sendSuccessResponse({ message: __("PRODUCT_LIST_EMPTY"), data: [], count: 0 }, res);
        }

        return utils.sendSuccessResponse({ message: __("PRODUCT_LIST_SUCCESS"), data: products, count: count }, res);
    } catch (error) {
        logger.error(req.logAction, "product list error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "product controller";
        return utils.sendErrorResponse(error, res);
    }
};

exports.BuyerOwnProductList = async (req, res) => {
    try {
        let data = req.body;
        const pageSize = data.limit || 10;
        const sortByField = data.orderBy || "createdAt";
        const sortOrder = parseInt(data.order) || -1;
        const pageNo = parseInt(data.pageNo) || 1;
        let query = {};

        // Ensure to filter products by the specific buyer's ID
        query.buyer = req.buyer._id;

        // Add condition to show only products where productAvailable is true
        query.productAvailable = true;

        if (data.fieldName && data.fieldValue) {
            query[data.fieldName] = { $regex: data.fieldValue || '', $options: 'i' };
        }

        if (data.search) {
            data.search = data.search.trim();
            query['$or'] = [
                { title: { $regex: data.search || '', $options: 'i' } },
                { description: { $regex: data.search || '', $options: 'i' } },
                { 'category.name': { $regex: data.search || '', $options: 'i' } }
            ];
        }

        if (data.status) {
            query.status = data.status;
        }

        let count = await service.countData(query);

        const products = await service.aggregateListOwnProductBuyer(query, sortByField, sortOrder, pageNo, pageSize);

        if (products.length === 0) {
            return utils.sendSuccessResponse({ message: __("PRODUCT_LIST_EMPTY"), data: [], count: 0 }, res);
        }

        return utils.sendSuccessResponse({ message: __("PRODUCT_LIST_SUCCESS"), data: products, count: count }, res);
    } catch (error) {
        logger.error(req.logAction, "product list error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "product controller";
        return utils.sendErrorResponse(error, res);
    }
};

// exports.buyerOwnProductHistory = async (req, res) => {
//     try {
//         const buyerId = req.buyer._id;

//         // Fetch all orders for the buyer
//         const orders = await orderService.findWithProducts({ buyer: buyerId });

//         // Separate orders into current and past
//         const currentOrders = [];
//         const pastOrders = [];

//         orders.forEach(order => {
//             if (['placed', 'confirmed', 'packed', 'shipped', 'inTransit'].includes(order.status)) {
//                 currentOrders.push(order);
//             } else if (order.status === 'delivered') {
//                 pastOrders.push(order);
//             }
//         });

//         // Extract products from orders
//         const currentProducts = currentOrders.map(order => order.product);
//         const pastProducts = pastOrders.map(order => order.product);

//         // Send response
//         return utils.sendSuccessResponse({
//             message: __("PRODUCT_LIST_SUCCESS"),
//             data: {
//                 currentProducts,
//                 pastProducts
//             }
//         }, res);

//     } catch (error) {
//         logger.error(req.logAction, "Past And Current Product list error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
//         error.error_description = "Product controller";
//         return utils.sendErrorResponse(error, res);
//     }
// };

exports.buyerOwnProductHistory = async (req, res) => {
    try {
        // in history I have to show that product which have order created but only status should be delivered , cancelled
        const buyerId = req.buyer._id;

        // Fetch all orders for the buyer
        const orders = await orderService.findWithProducts({ buyer: buyerId });

        console.log("our order are ============>>>>>", orders)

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

exports.update = async (req, res) => {
    try {
        let data = req.body;
        let product = await service.findOne({ _id: req.params._id });

        if (!product) {
            return utils.sendErrorResponse({ message: __("PRODUCT_DOES_NOT_EXIST"), data: {} }, res);
        }

        const products = await service.findAndUpdate({ _id: product._id }, { $set: data });
        return utils.sendSuccessResponse({ message: __("PRODUCT_UPDATE_SUCCESS"), data: products }, res);
    }
    catch (error) {
        logger.error(req.logAction, "Product edit error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Product edit controller";
        utils.sendErrorResponse(error, res);
    }
}

exports.detail = async (req, res) => {
    try {
        let rateDetail = null;
        let product = await service.findOneWithDetails(
            { _id: req.params._id },
        );
        if (!product) {
            return utils.sendErrorResponse({ message: __("PRODUCT_DOES_NOT_EXIST"), data: {} }, res);
        }

        rateDetail = await rateService.findOne({ ratedBy: req.user._id, productId: product._id });

        let order = await orderService.findOneWithDetails({ product: product._id });
        let trackData = null;
        if (order) {
            trackData = {
                _id: order._id,
                orderID: order.orderID,
                title: order.title,
                amount: order.amount,
                quantity: order.quantity,
                status: order.status,
                placedAt: order.placedAt,
                confirmedAt: order.confirmedAt,
                packedAt: order.packedAt,
                shippedAt: order.shippedAt,
                deliveredAt: order.deliveredAt,
                buyerAddress: order.buyerAddress,
                expectedDeliveryDate: order.expectedDeliveryDate,
                cancelledAt: order.cancelledAt,
                onTheWayAt: order.onTheWayAt,
                seller: order.seller,
            }
        }
        let response = {
            ...product,
            trackData,
            rateDetail
        }
        return utils.sendSuccessResponse({ message: __("PRODUCT_DETAILS_SUCCESS"), data: response }, res);
    }
    catch (error) {
        logger.error(req.logAction, "Products detail error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Products controller";
        return utils.sendErrorResponse(error, res);
    }
}

exports.trackYourOrders = async (req, res) => {
    try {
        let data = req.body;

        let order = await orderService.findOne({ product: data.product });
        if (!order) {
            return utils.sendErrorResponse({ message: __("ORDER_DOES_NOT_EXIST"), data: {} }, res);
        }

        let trackData = {
            orderID: order.orderID,
            title: order.title,
            status: order.status,
            amount: order.amount,
            quantity: order.quantity,
            currency: order.currency,
            currencySymbol: order.currencySymbol,
            placedAt: order.placedAt,
            confirmedAt: order.confirmedAt,
            packedAt: order.packedAt,
            shippedAt: order.shippedAt,
            buyerAddress: order.buyerAddress,
            deliveredAt: order.deliveredAt,
            expectedDeliveryDate: order.expectedDeliveryDate,
            onTheWayAt: order.onTheWayAt,
            cancelledAt: order.cancelledAt,
        }

        return utils.sendSuccessResponse({ message: __("TRACK_YOUR_ORDER"), data: trackData }, res);
    }
    catch (error) {
        logger.error(req.logAction, "Products Track order detail error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Products controller";
        return utils.sendErrorResponse(error, res);
    }
}

exports.remove = async (req, res) => {
    try {
        let product = await service.findOne({ _id: req.params._id });

        if (!product) {
            return utils.sendErrorResponse({ message: __("PRODUCT_DOES_NOT_EXIST"), data: {} }, res);
        }

        await service.removeData({ "_id": req.params._id });

        return utils.sendSuccessResponse({ message: __("PRODUCT_REMOVE_SUCCESS"), data: {} }, res);
    }
    catch (error) {
        logger.error(req.logAction, "Products remove error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Products controller";
        return utils.sendErrorResponse(error, res);
    }
}

exports.historyProductDetails = async (req, res) => {
    try {
        let producthistory = await orderService.findOneWithDetails({ product: req.params._id });

        if (!producthistory) {
            return utils.sendErrorResponse({ message: __("PRODUCT_DOES_NOT_EXIST"), data: {} }, res);
        }

        return utils.sendSuccessResponse({ message: __("PRODUCT_HISTORY_DETAILS"), data: producthistory }, res);
    }
    catch (error) {
        logger.error(req.logAction, "Products remove error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Products controller";
        return utils.sendErrorResponse(error, res);
    }
}