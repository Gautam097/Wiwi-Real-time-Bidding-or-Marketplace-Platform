'use strict'
const utils = require('../../../utils/globals');
const service = require('../services/helpSupport');
const logger = require('../../../config/logger');

exports.add = async (req, res) => {
    try {
        let data = req.body;

        let supportExist = await service.findOne({
            officePlace: data.officePlace
        });

        if (supportExist) {
            return utils.sendErrorResponse({ message: __("HELP_AND_SUPPORT_ALREADY_ADDED"), data: {} }, res);
        }

        let helpAndSupport = await service.createOne(data);

        return utils.sendSuccessResponse({ message: __("HELP_AND_SUPPORT_ADD_SUCCESS"), data: helpAndSupport }, res);
    }
    catch (error) {
        logger.error(req.logAction, "Help and support add error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Help and support controller";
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
                officePlace: { $regex: data.search || '', $options: 'i' }
            },
            { "details.address": { $regex: data.search || '', $options: 'i' } },
            { "details.email": { $regex: data.search || '', $options: 'i' } },
            { "details.telphone": { $regex: data.search || '', $options: 'i' } }
            ];

        }

        let count = await service.countData(obj);
        let aggregateList = await service.aggregateList(obj, sortByField, sortOrder, pageNo, pageSize);
        if (aggregateList.length == 0) {
            return utils.sendSuccessResponse({ message: __("HELP_AND_SUPPORT_LIST_EMPTY"), data: [], count: 0 }, res);
        };
        return utils.sendSuccessResponse({ message: __("HELP_AND_SUPPORT_LIST_SUCCESS"), data: aggregateList, count: count }, res);
    }
    catch (error) {
        logger.error(req.logAction, "Help and support list error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Help and support controller";
        return utils.sendErrorResponse(error, res);
    }
}

exports.update = async (req, res) => {
    try {
        let data = req.body;
        let support = await service.findOne({ _id: req.params._id });
        if (!support) {
            return utils.sendErrorResponse({ message: __("HELP_AND_SUPPORT_DOES_NOT_EXIST"), data: {} }, res);
        }

        const helpAndSupport = await service.findAndUpdate({ _id: support._id }, { $set: data });
        return utils.sendSuccessResponse({ message: __("HELP_AND_SUPPORT_UPDATE_SUCCESS"), data: helpAndSupport }, res);
    }
    catch (error) {
        logger.error(req.logAction, "Help and support edit error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Help and support edit controller";
        utils.sendErrorResponse(error, res);
    }
}

exports.detail = async (req, res) => {
    try {
        let helpAndSupport = await service.findOne({ _id: req.params._id });

        if (!helpAndSupport) {
            return utils.sendErrorResponse({ message: __("HELP_AND_SUPPORT_NOT_EXIST"), data: {} }, res);
        }
        return utils.sendSuccessResponse({ message: __("HELP_AND_SUPPORT_DETAILS_SUCCESS"), data: helpAndSupport }, res);
    }
    catch (error) {
        logger.error(req.logAction, "Help and support detail error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Help and support controller";
        return utils.sendErrorResponse(error, res);
    }
}

exports.remove = async (req, res) => {
    try {
        let helpAndSupport = await service.findOne({ _id: req.params._id });

        if (!helpAndSupport) {
            return utils.sendErrorResponse({ message: __("HELP_AND_SUPPORT_NOT_EXIST"), data: {} }, res);
        }

        let support = await service.removeData({ "_id": req.params._id });

        return utils.sendSuccessResponse({ message: __("HELP_AND_SUPPORT_REMOVE_SUCCESS"), data: {} }, res);
    }
    catch (error) {
        logger.error(req.logAction, "Help and support remove error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Help and support controller";
        return utils.sendErrorResponse(error, res);
    }
}