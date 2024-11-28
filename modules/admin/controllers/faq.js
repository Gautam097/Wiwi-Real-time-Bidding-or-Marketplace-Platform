'use strict'
const utils = require('../../../utils/globals');
const service = require('../services/faq');
const logger = require('../../../config/logger');

exports.add = async (req, res) => {
    try {
        let data = req.body;
        let alreadyExist = await service.findOne({
            question: data.question,
            status: 'active'
        });

        if (alreadyExist) {
            return utils.sendErrorResponse({ message: __("FAQ_ALREADY_EXIST"), data: {} }, res);
        }

        data.status = "active"

        let result = await service.createOne(data);
        return utils.sendSuccessResponse({ message: __("FAQ_ADD_SUCCESS"), data: result }, res);
    }
    catch (error) {
        logger.error(req.logAction, "Faq add error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Faq controller";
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
                question: { $regex: data.search || '', $options: 'i' }
            }, {
                answer: { $regex: data.search || '', $options: 'i' }
            }];

        }
        if (data.status) {
            obj.status = data.status
        }
        else {
            obj.status = 'active'
        }
        let count = await service.countData(obj);

        let aggregateList = await service.aggregateList(obj, sortByField, sortOrder, pageNo, pageSize);
        if (aggregateList.length == 0) {
            return utils.sendSuccessResponse({ message: __("FAQ_LIST_EMPTY"), data: [], count: 0 }, res);
        };
        return utils.sendSuccessResponse({ message: __("FAQ_LIST_SUCCESS"), data: aggregateList, count: count }, res);
    }
    catch (error) {
        logger.error(req.logAction, "Faq list error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Faq controller";
        return utils.sendErrorResponse(error, res);
    }
}

exports.getFaqList = async (req, res) => {
    try {
        let faqList = await service.list({});

        if (!faqList) {
            return utils.sendErrorResponse({ message: __("FAQS_DOES_NOT_EXIST") });
        }
        return utils.sendSuccessResponse({ message: __("FAQS_LIST"), data: faqList }, res);
    }
    catch (error) {
        logger.error(req.logAction, "Faqs List error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "faqs controller";
        return utils.sendErrorResponse(error, res);
    }
}

exports.update = async (req, res) => {
    try {
        let data = req.body;

        let faqExist = await service.findOne({ _id: req.params._id });

        if (!faqExist) {
            return utils.sendErrorResponse({ message: __("FAQ_DOES_NOT_EXIST"), data: {} }, res);
        }

        let updatedResult = await service.updateById({ _id: faqExist._id }, { $set: data });

        return utils.sendSuccessResponse({ message: __("FAQ_UPDATE_SUCCESS"), data: updatedResult }, res);
    }
    catch (error) {
        logger.error(req.logAction, "Faq update error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Faq controller";
        return utils.sendErrorResponse(error, res);
    }
}

exports.detail = async (req, res) => {
    try {
        let faq = await service.findOne({ "_id": req.params._id });

        if (!faq) {
            return utils.sendErrorResponse({ message: __("FAQ_NOT_EXIST") });
        }
        return utils.sendSuccessResponse({ message: __("FAQ_DETAILS_SUCCESS"), data: faq }, res);
    }
    catch (error) {
        logger.error(req.logAction, "Faq detail error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Faq controller";
        return utils.sendErrorResponse(error, res);
    }
}

exports.remove = async (req, res) => {
    try {
        let faq = await service.findOne({ "_id": req.params._id });
        if (!faq) {
            return utils.sendErrorResponse({ message: __("FAQ_NOT_EXIST") });
        }
        let updateFaqs = await service.findAndUpdate({
            "_id": req.params._id
        }, {
            status: "deleted"
        });

        return utils.sendSuccessResponse({ message: __("FAQ_REMOVE_SUCCESS"), data: {} }, res);
    }
    catch (error) {
        logger.error(req.logAction, "Faq remove error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Faq controller";
        return utils.sendErrorResponse(error, res);
    }
}