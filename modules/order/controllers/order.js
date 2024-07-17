'use strict'
const utils = require('../../../utils/globals');
const service = require('../services/order');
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
            obj['$or'] = [{
                name: { $regex: data.search || '', $options: 'i' }
            },
            {
                status: { $regex: data.search || '', $options: 'i' }
            }];
        }

        if (data.status) {
            obj.status = data.status;
        }

        let count = await service.countData(obj);
        let aggregateList = await service.aggregateList(obj, sortByField, sortOrder, pageNo, pageSize);

        if (aggregateList.length == 0) {
            return utils.sendSuccessResponse({ message: __("ORDER_LIST_EMPTY"), data: [], count: 0 }, res);
        }
        return utils.sendSuccessResponse({ message: __("ORDER_LIST_SUCCESS"), data: aggregateList, count: count }, res);
    } catch (error) {
        logger.error(req.logAction, "Order list error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Order controller";
        return utils.sendErrorResponse(error, res);
    }
};

exports.detail = async (req, res) => {
    try {
        let order = await service.findOneWithDetails({ _id: req.params._id });

        if (!order) {
            return utils.sendErrorResponse({ message: __("ORDER_DOES_NOT_EXIST"), data: {} }, res);
        }

        return utils.sendSuccessResponse({ message: __("ORDER_DETAILS_SUCCESS"), data: order }, res);
    }
    catch (error) {
        logger.error(req.logAction, "Orders detail error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Orders controller";
        return utils.sendErrorResponse(error, res);
    }
}
