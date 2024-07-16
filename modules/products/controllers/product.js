'use strict'
const utils = require('../../../utils/globals');
const service = require('../services/product');
const logger = require('../../../config/logger');

exports.add = async (req, res) => {
    try {
        let data = req.body;

        data.buyer = req.buyer._id;

        let product = await service.createOne(data);

        return utils.sendSuccessResponse({ message: __("PRODUCT_ADD_SUCCESS"), data: product }, res);
    }
    catch (error) {
        logger.error(req.logAction, "Product add error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Product controller";
        return utils.sendErrorResponse(error, res);
    }
}

exports.list = async (req, res) => {
    try {
        let data = req.body;
        const pageSize = data.limit || 10;
        const sortByField = data.orderBy || "createdAt";
        const sortOrder = parseInt(data.order) || -1;
        const pageNo = parseInt(data.pageNo) || 1;
        let query = {};
        

        if (data.fieldName && data.fieldValue) {
            query[data.fieldName] = { $regex: data.fieldValue || '', $options: 'i' };
        }

        if (data.search) {
            data.search = data.search.trim();
            query['$or'] = [
                { description: { $regex: data.search || '', $options: 'i' } },
                { details: { $regex: data.search || '', $options: 'i' } },
                { 'CategoryDetails.name': { $regex: data.search || '', $options: 'i' } } // Add this line to search by category name
            ];
        }

        if (data.status) {
            query.status = data.status;
        }

        const products = await service.aggregateList(query, sortByField, sortOrder, pageNo, pageSize);

        if (products.length === 0) {
            return utils.sendSuccessResponse({ message: __("PRODUCT_LIST_EMPTY"), data: [], count: 0 }, res);
        }

        return utils.sendSuccessResponse({ message: __("PRODUCT_LIST_SUCCESS"), data: products, count: products.length }, res);
    } catch (error) {
        logger.error(req.logAction, "product list error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "product controller";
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
        let product = await service.findOne({ _id: req.params._id });

        if (!product) {
            return utils.sendErrorResponse({ message: __("PRODUCT_DOES_NOT_EXIST"), data: {} }, res);
        }
        return utils.sendSuccessResponse({ message: __("PRODUCT_DETAILS_SUCCESS"), data: product }, res);
    }
    catch (error) {
        logger.error(req.logAction, "Products detail error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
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

// Buyer product Details which he added 
exports.buyerProductDetail = async (req, res) => {
    try {
        // let data = req.body;

        // const pageSize = data.limit || 10;
        // const sortByField = data.orderBy || "createdAt";
        // const sortOrder = parseInt(data.order) || -1;
        // const pageNo = parseInt(data.pageNo) || 1;

        // let query = {};

        // if (data.fieldName && data.fieldValue) {
        //     query[data.fieldName] = { $regex: data.fieldValue || '', $options: 'i' };
        // }

        // if (data.search) {
        //     data.search = data.search.trim();
        //     query['$or'] = [
        //         { description: { $regex: data.search || '', $options: 'i' } },
        //         { details: { $regex: data.search || '', $options: 'i' } }
        //     ];
        // }

        // if (data.status) {
        //     query.status = data.status;
        // }

        let product = await service.find({ buyer : req.params._id});

        if (!product) {
            return utils.sendErrorResponse({ message: __("PRODUCT_DOES_NOT_EXIST"), data: {} }, res);
        }

        return utils.sendSuccessResponse({ message: __("PRODUCT_LIST_WHICH_YOU_ADDED"), data: product }, res);
    }
    catch (error) {
        logger.error(req.logAction, "Buyer Product Details error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Products controller";
        return utils.sendErrorResponse(error, res);
    }
}