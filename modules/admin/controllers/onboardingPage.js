'use strict'
const utils = require('../../../utils/globals');
const service = require('../services/onboardingPage');
const logger = require('../../../config/logger');

exports.addOnboarding = async (req, res) => {
    try {
        let data = req.body;

        let onBoardingExist = await service.findOne({ title: data.title, status: 'active' });

        if (onBoardingExist) {
            return utils.sendErrorResponse({ message: __("ONBOARDING_PAGE_ALREADY_EXIST"), data: {} }, res);
        }

        let result = await service.createOne(data);
        return utils.sendSuccessResponse({ message: __("ONBOARDING_PAGE_ADD_SUCCESS"), data: result }, res);
    }
    catch (error) {
        logger.error(req.logAction, "onBoarding add error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Onboarding controller";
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
                title: { $regex: data.search || '', $options: 'i' }
            }, {
                subTitle: { $regex: data.search || '', $options: 'i' }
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
            return utils.sendSuccessResponse({ message: __("ONBOARDING_PAGE_LIST_EMPTY"), data: [], count: 0 }, res);
        };
        return utils.sendSuccessResponse({ message: __("ONBOARDING_PAGE_LIST_SUCCESS"), data: aggregateList, count: count }, res);
    }
    catch (error) {
        logger.error(req.logAction, "Onboarding Page list error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Onboarding controller";
        return utils.sendErrorResponse(error, res);
    }
}

exports.updateOnboarding = async (req, res) => {
    try {
        let data = req.body;

        let onboardingExist = await service.findOne({ _id: req.params._id });

        if (!onboardingExist) {
            return utils.sendErrorResponse({ message: __("ONBOARDING_PAGE_DOES_NOT_EXIST"), data: {} }, res);
        }

        let updatedResult = await service.updateById({ _id: onboardingExist._id }, { $set: data });

        return utils.sendSuccessResponse({ message: __("ONBOARDING_PAGE_UPDATE_SUCCESS"), data: updatedResult }, res);
    }
    catch (error) {
        logger.error(req.logAction, "Onboarding Page update error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Onboarding Page controller";
        return utils.sendErrorResponse(error, res);
    }
}

exports.detailsOnboarding = async (req, res) => {
    try {
        let onboarding = await service.findOne({ "_id": req.params._id });

        if (!onboarding) {
            return utils.sendErrorResponse({ message: __("ONBOARDING_PAGE_NOT_EXIST") });
        }
        return utils.sendSuccessResponse({ message: __("ONBOARDING_PAGE_DETAILS_SUCCESS"), data: onboarding }, res);
    }
    catch (error) {
        logger.error(req.logAction, "Onboarding Page detail Error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Onboarding Page controller";
        return utils.sendErrorResponse(error, res);
    }
}

exports.removeOnboarding = async (req, res) => {
    try {
        let onboarding = await service.findOne({ "_id": req.params._id });
        if (!onboarding) {
            return utils.sendErrorResponse({ message: __("ONBOARDING_PAGE_NOT_EXIST") });
        }
        await service.remove({ "_id": req.params._id });

        return utils.sendSuccessResponse({ message: __("ONBOARDING_PAGE_DELETE_SUCCESS"), data: {} }, res);
    }
    catch (error) {
        logger.error(req.logAction, "Onboarding Page Remove Error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Onboarding Page Controller";
        return utils.sendErrorResponse(error, res);
    }
}

exports.onboardingDelete = async (req, res) => {
    try {
        let onboarding = await service.findOne({ "_id": req.params._id });
        if (!onboarding) {
            return utils.sendErrorResponse({ message: __("ONBOARDING_PAGE_NOT_EXIST") });
        }
        await service.findAndUpdate({ "_id": onboarding._id }, {
            $set: {
                status: 'inactive'
            }
        });

        return utils.sendSuccessResponse({ message: __("ONBOARDING_PAGE_REMOVE_SUCCESS"), data: {} }, res);
    }
    catch (error) {
        logger.error(req.logAction, "Onboarding Page Delete Error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Onboarding Page Controller";
        return utils.sendErrorResponse(error, res);
    }
}