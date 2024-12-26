'use strict'
const utils = require('../../../utils/globals');
const bidService = require('../services/bids');
const productService = require('../../products/services/product');
const orderService = require('../../order/services/order');
const userService = require('../../users/services/user');
const logger = require('../../../config/logger');

exports.sellerCurrentProductList = async (req, res) => {
    try {
        let data = req.body;

        // Pagination and sorting configuration
        const pageSize = parseInt(data.limit) || 10;
        const sortByField = data.orderBy || "createdAt";
        const sortOrder = parseInt(data.order) || -1;
        const pageNo = parseInt(data.pageNo) || 1;

        // Base query to filter by seller ID
        let query = {
            "bidder._id": req.seller._id, // Ensure the seller's ID matches the bidder ID
        };

        // Add field-based filtering
        if (data.fieldName && data.fieldValue) {
            query[data.fieldName] = { $regex: data.fieldValue.trim(), $options: 'i' };
        }

        // Add search filtering
        if (data.search) {
            const search = data.search.trim();
            query['$or'] = [
                { "product.title": { $regex: search, $options: 'i' } },
                { "product.description": { $regex: search, $options: 'i' } },
            ];
        }

        // Add status filtering
        if (data.status) {
            query["order.status"] = data.status;
        }

        // Fetch the total count of matching records
        const count = await bidService.countData(query);

        // Fetch the paginated and sorted products
        const products = await bidService.aggregateListOwnProductSeller(query, sortByField, sortOrder, pageNo, pageSize);

        // Return response for empty results
        if (products.length === 0) {
            return utils.sendSuccessResponse(
                { message: __("PRODUCT_LIST_EMPTY"), data: [], count: 0 },
                res
            );
        }

        // Return the response with product data
        return utils.sendSuccessResponse(
            { message: __("PRODUCT_LIST_SUCCESS"), data: products, count },
            res
        );
    } catch (error) {
        console.error("Error in sellerCurrentProductList: ", error);
        logger.error(req.logAction, "product list error", `ERROR: ${error.message}`, `STACK: ${error.stack}`);
        error.error_description = "product controller";
        return utils.sendErrorResponse(error, res);
    }
};

// exports.sellerOwnProductHistory = async (req, res) => {
//     try {
//         // in history I have to show that product which have order created but only status should be delivered , cancelled
//         const sellerId = req.seller._id;

//         // Fetch all orders for the buyer
//         const orders = await orderService.findWithProducts({ seller: sellerId });

//         // console.log("our order are ============>>>>>", orders)

//         // Separate orders into past according to status
//         const pastOrders = [];

//         orders.forEach(order => {
//             if (['delivered', 'cancelled'].includes(order.status)) {
//                 pastOrders.push(order);
//             }
//         });

//         // let count = await orderService.countData(orders);

//         // Extract products from orders
//         // const pastProducts = pastOrders.map(order => order.product);

//         return utils.sendSuccessResponse({ message: __("PRODUCT_LIST_SUCCESS"), data: pastOrders, count: pastOrders.length }, res);

//     } catch (error) {
//         logger.error(req.logAction, "Past And Current Product list error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
//         error.error_description = "Product controller";
//         return utils.sendErrorResponse(error, res);
//     }
// };

exports.sellerOwnProductHistoryUpdated = async (req, res) => {
    try {
        let data = req.body;

        const pageSize = data.limit || 10;
        const sortByField = data.orderBy || "createdAt";
        const sortOrder = data.order || -1;
        const pageNo = data.pageNo || 1;

        let obj = {};

        // Filter by seller's ID
        obj.seller = req.seller._id;

        // Only include orders with status 'delivered' or 'cancelled'
        obj.status = { $in: ['delivered', 'cancelled'] };

        // Additional search/filter options
        if (data.fieldName && data.fieldValue) {
            obj[data.fieldName] = { $regex: data.fieldValue || '', $options: 'i' };
        }

        if (data.search) {
            data.search = data.search.trim();
            obj['$or'] = [
                { "product.title": { $regex: data.search || '', $options: 'i' } },
                { status: { $regex: data.search || '', $options: 'i' } },
            ];
        }

        // Get total count and paginated data
        let count = await orderService.countData(obj);
        let aggregateList = await orderService.aggregateListsellerOwnProductHistory(obj, sortByField, sortOrder, pageNo, pageSize);

        if (aggregateList.length === 0) {
            return utils.sendSuccessResponse({ message: __("PRODUCT_LIST_EMPTY"), data: [], count: 0 }, res);
        }

        return utils.sendSuccessResponse({ message: __("PRODUCT_LIST_SUCCESS"), data: aggregateList, count: count }, res);
    } catch (error) {
        logger.error(req.logAction, "Product list error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Product Controller";
        return utils.sendErrorResponse(error, res);
    }
};

exports.list = async (req, res) => {
    try {
        let data = req.body;

        const pageSize = data.limit || 10;
        const sortByField = data.orderBy || "createdAt";
        const sortOrder = data.order || -1;
        const pageNo = data.pageNo || 1;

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