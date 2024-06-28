'use strict'
const utils = require('../../../utils/globals');
const service = require('../services/category');
const logger = require('../../../config/logger');

exports.add = async (req, res) => {
    try {
        let data = req.body;

        let categoryExist = await service.findOne({
            name: data.name,
            status: { $in: ['active', 'inactive', 'deleted'] },
            parentDetails : data.parentDetails
        });

        if (categoryExist) {
            let catStatus = categoryExist.status;
            return utils.sendErrorResponse({ message: __(`CATEGORY_ALREADY_EXIST_AND_STATUS_IS_${catStatus.toUppercase()}`), data: {} }, res);
        }

        data.parentId = data.parentDetails;

        let category = await service.createOne(data);

        return utils.sendSuccessResponse({ message: __("CATEGORY_ADD_SUCCESS"), data: category }, res);
    }
    catch (error) {
        logger.error(req.logAction, "Category add error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Category controller";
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
                name: { $regex: data.search || '', $options: 'i' }
            },
            {
                status: { $regex: data.search || '', $options: 'i' }
            }];
        }

        if (data.status) {
            obj.status = data.status;
        }

        // console.log('Filter object:', JSON.stringify(obj, null, 2));

        let count = await service.countData(obj);
        let aggregateList = await service.aggregateList(obj, sortByField, sortOrder, pageNo, pageSize);

        // console.log('Aggregated list:', JSON.stringify(aggregateList, null, 2));

        if (aggregateList.length == 0) {
            return utils.sendSuccessResponse({ message: __("CATEGORY_LIST_EMPTY"), data: [], count: 0 }, res);
        }
        return utils.sendSuccessResponse({ message: __("CATEGORY_LIST_SUCCESS"), data: aggregateList, count: count }, res);
    } catch (error) {
        logger.error(req.logAction, "category list error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "category controller";
        return utils.sendErrorResponse(error, res);
    }
};

exports.update = async (req, res) => {
    try {
        let data = req.body;
        let category = await service.findOne({ _id: req.params._id });
        if (!category) {
            return utils.sendErrorResponse({ message: __("CATEGORY_DOES_NOT_EXIST"), data: {} }, res);
        }

        const categories = await service.findAndUpdate({ _id: category._id }, { $set: data });
        return utils.sendSuccessResponse({ message: __("CATEGORY_UPDATE_SUCCESS"), data: categories }, res);
    }
    catch (error) {
        logger.error(req.logAction, "Category edit error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Category edit controller";
        utils.sendErrorResponse(error, res);
    }
}

exports.detail = async (req, res) => {
    try {
        let category = await service.findOneAndPopulate({ _id: req.params._id , status: 'active'});

        if (!category) {
            return utils.sendErrorResponse({ message: __("CATEGORY_NOT_EXIST"), data: {} }, res);
        }
        return utils.sendSuccessResponse({ message: __("CATEGORY_DETAILS_SUCCESS"), data: category }, res);
    }
    catch (error) {
        logger.error(req.logAction, "Category detail error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Category controller";
        return utils.sendErrorResponse(error, res);
    }
}

exports.remove = async (req, res) => {
    try {
        let category = await service.findOne({
            _id: req.params._id,
            status: { $ne: 'deleted' }
        });

        if (!category) {
            return utils.sendErrorResponse({ message: __("CATEGORY_NOT_EXIST"), data: {} }, res);
        }

        let updatedCategory = await service.findAndUpdate({
            "_id": req.params._id
        }, {
            status: "deleted"
        });

        return utils.sendSuccessResponse({ message: __("CATEGORY_REMOVE_SUCCESS"), data: {} }, res);
    }
    catch (error) {
        logger.error(req.logAction, "Category remove error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Category controller";
        return utils.sendErrorResponse(error, res);
    }
}