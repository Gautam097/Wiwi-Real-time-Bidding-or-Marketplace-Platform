'use strict'
const utils = require('../../../utils/globals');
const service = require('../services/earning');
const logger = require('../../../config/logger');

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
            obj['$or'] = [
                { "buyer.name": { $regex: data.search || '', $options: 'i' } },
                { "seller.name": { $regex: data.search || '', $options: 'i' } },
                { "order.orderID": { $regex: data.search || '', $options: 'i' } },
                { "order.product.category.name": { $regex: data.search || '', $options: 'i' } }
            ];      
        }

         if (data.categoryName) {
            obj["order.product.category.name"] = { $regex: data.categoryName || '', $options: 'i' };
        }

        let count = await service.countData(obj);
        let aggregateList = await service.aggregateList(obj, sortByField, sortOrder, pageNo, pageSize);
        if (aggregateList.length == 0) {
            return utils.sendSuccessResponse({ message: __("EARNING_LIST_EMPTY"), data: [], count: 0 }, res);
        };
        return utils.sendSuccessResponse({ message: __("EARNING_LIST_SUCCESS"), data: aggregateList, count: count }, res);
    }
    catch (error) {
        logger.error(req.logAction, "Earning list error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Earning controller";
        return utils.sendErrorResponse(error, res);
    }
}