'use strict'
const utils = require('../../../utils/globals');
const logger = require('../../../config/logger');
const feedbackService = require('../services/feedback');

exports.add = async (req, res) => {
    try {
        let data = req.body;
        // Validate rating is a number and within range (e.g., 1-5)
        if (typeof data.rating !== 'number' || data.rating < 1 || data.rating > 5) {
            return utils.sendErrorResponse({ message: __("INVALID_RATING"), data: {} }, res);
        }

        let feedbackData = {
            userId: req.user._id,
            rating: data.rating,
            comments: data.comments
        }

        let feedback = await feedbackService.createOne(feedbackData);

        return utils.sendSuccessResponse({ message: __("FEEDBACK_SUBMITTED"), data: feedback }, res);
    }
    catch (error) {
        logger.error(req.logAction, "Feedback submit error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Feedback create controller";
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
            obj['$or'] = [
                { "rating": { $regex: data.search || '', $options: 'i' } },
                { "comments": { $regex: data.search || '', $options: 'i' } },
                { "userId.email": { $regex: data.search || '', $options: 'i' } }];
        }

        if (data.reviewed) {
            obj.reviewed = data.reviewed
        }

        if (data.addressed) {
            obj.addressed = data.addressed
        }

        if (data.status) {
            obj.status = data.status
        } else {
            obj.status = 'active'
        }

        let count = await feedbackService.countData(obj);

        let aggregateList = await feedbackService.aggregateList(obj, sortByField, sortOrder, pageNo, pageSize);
        if (aggregateList.length == 0) {
            return utils.sendSuccessResponse({ message: __("FEEDBACK_LIST_EMPTY"), data: [], count: 0 }, res);
        };
        return utils.sendSuccessResponse({ message: __("FEEDBACK_LIST_SUCCESS"), data: aggregateList, count: count }, res);
    }
    catch (error) {
        logger.error(req.logAction, "Feedback List error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Feedback List controller";
        return utils.sendErrorResponse(error, res);
    }
}

exports.details = async (req, res) => {
    try {
        let feedback = await feedbackService.findOne({ "_id": req.params._id, status: { $ne: 'deleted' } });

        if (!feedback) {
            return utils.sendErrorResponse({ message: __("FEEDBACK_DOES_NOT_EXIST"), data: {} }, res);
        }

        return utils.sendSuccessResponse({ message: __("FEEDBACK_DETAILS_SUCCESS"), data: feedback }, res);
    }
    catch (error) {
        logger.error(req.logAction, "Feedback Details error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Feedback Details controller";
        return utils.sendErrorResponse(error, res);
    }
}

exports.updateFeedback = async (req, res) => {
    try {
        let data = req.body;
        let feedback = await feedbackService.findOne({ _id: req.params._id });

        if (!feedback) {
            return utils.sendErrorResponse({ message: __("FEEDBACK_DOES_NOT_EXIST"), data: {} }, res);
        }

        const feedbacks = await feedbackService.findAndUpdate({ _id: feedback._id }, { $set: data });

        return utils.sendSuccessResponse({ message: __("FEEDBACK_UPDATE_SUCCESS"), data: feedbacks }, res);
    }
    catch (error) {
        logger.error(req.logAction, "Feedback Update error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Feedback Update controller";
        return utils.sendErrorResponse(error, res);
    }
}

exports.deleteFeedback = async (req, res) => {
    try {
        const feedback = await feedbackService.findOne({ _id: req.params._id });

        if (!feedback) {
            return utils.sendErrorResponse({ message: __("FEEDBACK_DOES_NOT_EXIST"), data: {} }, res);
        }

        await feedbackService.findAndUpdate({ _id: feedback._id }, { $set: { status: 'deleted' } });

        return utils.sendSuccessResponse({ message: __("FEEDBACK_DELETED_SUCCESSFULLY"), data: {} }, res);

    }
    catch (error) {
        logger.error(req.logAction, "Feedback Delete error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Feedback Delete controller";
        return utils.sendErrorResponse(error, res);
    }
}