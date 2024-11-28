'use strict'
const utils = require('../../../utils/globals');
const service = require('../services/homeBanner');
const logger = require('../../../config/logger');

exports.addHomeBanner = async (req, res) => {
    try {
        let data = req.body;

        let homeBannerExist = await service.findOne({ title: data.title, status: 'active' });

        if (homeBannerExist) {
            return utils.sendErrorResponse({ message: __("HOME_PAGE_BANNER_ALREADY_EXIST"), data: {} }, res);
        }

        let result = await service.createOne(data);
        return utils.sendSuccessResponse({ message: __("HOME_PAGE_BANNER_ADD_SUCCESS"), data: result }, res);
    }
    catch (error) {
        logger.error(req.logAction, "Home Page Banner add error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Home Page Banner controller";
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
                offer: { $regex: data.search || '', $options: 'i' }
            }, {
                title: { $regex: data.search || '', $options: 'i' }
            },
            {
                description: { $regex: data.search || '', $options: 'i' }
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
            return utils.sendSuccessResponse({ message: __("HOME_PAGE_BANNER_LIST_EMPTY"), data: [], count: 0 }, res);
        };
        return utils.sendSuccessResponse({ message: __("HOME_PAGE_BANNER_LIST_SUCCESS"), data: aggregateList, count: count }, res);
    }
    catch (error) {
        logger.error(req.logAction, "Home Page Banner list error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Home Page Banner controller";
        return utils.sendErrorResponse(error, res);
    }
}

exports.getListBanner = async (req, res) => {
    try {
        let homeBanner = await service.list({});

        if (!homeBanner) {
            return utils.sendErrorResponse({ message: __("HOME_PAGE_BANNER_DOES_NOT_EXIST") });
        }
        return utils.sendSuccessResponse({ message: __("HOME_PAGE_BANNER_LIST"), data: homeBanner }, res);
    }
    catch (error) {
        logger.error(req.logAction, "Home Page Banner update error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Home Page Banner Page controller";
        return utils.sendErrorResponse(error, res);
    }
}

exports.updateHomeBanner = async (req, res) => {
    try {
        let data = req.body;

        let hombBannerExist = await service.findOne({ _id: req.params._id });

        if (!hombBannerExist) {
            return utils.sendErrorResponse({ message: __("HOME_PAGE_BANNER_DOES_NOT_EXIST"), data: {} }, res);
        }

        let updatedResult = await service.updateById({ _id: hombBannerExist._id }, { $set: data });

        return utils.sendSuccessResponse({ message: __("HOME_PAGE_BANNER_UPDATE_SUCCESS"), data: updatedResult }, res);
    }
    catch (error) {
        logger.error(req.logAction, "Home Page Banner update error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Home Page Banner Page controller";
        return utils.sendErrorResponse(error, res);
    }
}

exports.detailsHomeBanner = async (req, res) => {
    try {
        let homeBanner = await service.findOne({ "_id": req.params._id });

        if (!homeBanner) {
            return utils.sendErrorResponse({ message: __("HOME_PAGE_BANNER_DOES_NOT_EXIST") });
        }
        return utils.sendSuccessResponse({ message: __("HOME_PAGE_BANNER_DETAILS_SUCCESS"), data: homeBanner }, res);
    }
    catch (error) {
        logger.error(req.logAction, "Home Page Banner detail Error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Home Page Banner controller";
        return utils.sendErrorResponse(error, res);
    }
}

exports.removeHomeBanner = async (req, res) => {
    try {
        let homeBanner = await service.findOne({ "_id": req.params._id });
        if (!homeBanner) {
            return utils.sendErrorResponse({ message: __("HOME_PAGE_BANNER_DOES_NOT_EXIST") });
        }
        await service.remove({ "_id": req.params._id });

        return utils.sendSuccessResponse({ message: __("HOME_PAGE_BANNER_DELETE_SUCCESS"), data: {} }, res);
    }
    catch (error) {
        logger.error(req.logAction, "Home Page Banner Remove Error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Home Page Banner Controller";
        return utils.sendErrorResponse(error, res);
    }
}

exports.homeBannerDelete = async (req, res) => {
    try {
        let homeBanner = await service.findOne({ "_id": req.params._id });
        if (!homeBanner) {
            return utils.sendErrorResponse({ message: __("HOME_PAGE_BANNER_DOES_NOT_EXIST") });
        }
        await service.findAndUpdate({ "_id": homeBanner._id }, {
            $set: {
                status: 'inactive'
            }
        });

        return utils.sendSuccessResponse({ message: __("HOME_PAGE_BANNER_REMOVE_SUCCESS"), data: {} }, res);
    }
    catch (error) {
        logger.error(req.logAction, "Home Page Banner Delete Error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Home Page Banner Controller";
        return utils.sendErrorResponse(error, res);
    }
}