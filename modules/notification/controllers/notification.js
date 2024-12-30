'use strict'
const utils = require('../../../utils/globals');
const service = require('../services/notification');
const userService = require('../../users/services/user');
const logger = require('../../../config/logger');

exports.list = async (req, res) => {
    try {
        let data = req.body;

        let pageSize = data.limit || 10;
        let sortByField = data.orderBy || "createdAt";
        let sortOrder = data.order || -1;
        let pageNo = data.pageNo || 1;
        let userId = req.user._id;

        let obj = {};

        obj.user = userId;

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

        if (data.read) {
            obj.read = data.read
        }
        else {
            obj.read = 'false'
        }

        let count = await service.countData(obj);
        let aggregateList = await service.aggregateList(obj, sortByField, sortOrder, pageNo, pageSize);

        if (aggregateList.length == 0) {
            return utils.sendSuccessResponse({ message: __("NOTIFICATION_LIST_EMPTY"), data: [], count: 0 }, res);
        }
        else {
            // Reset unread notification count
            let updatedNotiCount = await userService.findAndUpdate(
                { _id: userId },
                { $set: { notificationUnreadCount: 0 } }
            );
            console.log("updated notification when user list all data of notification====>>> ", updatedNotiCount);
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

        let matchReqUser = await service.findOne({ user: req.user._id });

        if (!matchReqUser) {
            return utils.sendErrorResponse({ message: __("NOT_AUTHORIZED_TO_UPDATE_THIS_NOTIFICATION") }, res);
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

exports.deleteNotification = async (req, res) => {
    try {
        let notificationExist = await service.findOne({ _id: req.params._id });
        if (!notificationExist) {
            return utils.sendErrorResponse({ message: __("NOTIFICATION_DOES_NOT_EXIST") }, res);
        }

        let matchReqUser = await service.findOne({ user: req.user._id });

        if (!matchReqUser) {
            return utils.sendErrorResponse({ message: __("NOT_AUTHORIZED_TO_DELETE_THIS_NOTIFICATION") }, res);
        }

        await service.remove(notificationExist._id);

        return utils.sendSuccessResponse({ message: __("NOTIFICATION_DELETED_SUCCESSFULLY") }, res);
    }
    catch (error) {
        logger.error(req.logAction, "Notification Delete error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Notification controller";
        return utils.sendErrorResponse(error, res);
    }
}