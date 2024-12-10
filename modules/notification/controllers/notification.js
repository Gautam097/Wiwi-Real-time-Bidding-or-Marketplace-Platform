'use strict'
const utils = require('../../../utils/globals');
const service = require('../services/notification');
const logger = require('../../../config/logger');

exports.list = async (req, res) => {
    try {
        let data = req.body;

        let pageSize = data.limit || 10;
        let sortByField = data.orderBy || "createdAt";
        let sortOrder = data.order || -1;
        let pageNo = data.pageNo || 1;

        let obj = {};

        obj.user = req.user._id;

        if (data.fieldName && data.fieldValue) {
            obj[data.fieldName] = { $regex: data.fieldValue || '', $options: 'i' };
        }

        if (data.search) {
            data.search = data.search.trim();
            obj['$or'] = [{
                message: { $regex: data.search || '', $options: 'i' }
            },
            {
                title: { $regex: data.search || '', $options: 'i' }
            },
            {
                type: { $regex: data.search || '', $options: 'i' }
            }];
        }

        if (data.status) {
            obj.status = data.status;
        }

        let count = await service.countData(obj);
        let aggregateList = await service.aggregateList(obj, sortByField, sortOrder, pageNo, pageSize);

        if (aggregateList.length == 0) {
            return utils.sendSuccessResponse({ message: __("NOTIFICATION_LIST_EMPTY"), data: [], count: 0 }, res);
        }
        return utils.sendSuccessResponse({ message: __("NOTIFICATION_LIST_SUCCESS"), data: aggregateList, count: count }, res);
    } catch (error) {
        logger.error(req.logAction, "Notification list error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Notification controller";
        return utils.sendErrorResponse(error, res);
    }
};

exports.markAsRead = async (req, res) => {
    try {
        let notificationExist = await service.findOne({ _id: req.params._id });

        if (!notificationExist) {
            return utils.sendErrorResponse({ message: __("NOTIFICATION_DOES_NOT_EXIST") }, res);
        }

        let updateNotification = await service.findAndUpdate({ _id: notificationExist._id }, {
            read: true,
        });

        return utils.sendSuccessResponse({ message: __("NOTIFICATION_UPDATED_SUCCESSFULLY"), data: updateNotification }, res);
    }
    catch (error) {
        logger.error(req.logAction, "Notification Update MarkAsRead error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Notification controller";
        return utils.sendErrorResponse(error, res);
    }
}