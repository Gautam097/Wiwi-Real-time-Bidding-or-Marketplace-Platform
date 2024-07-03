'use strict'
const utils = require('../../../utils/globals');
const service = require('../services/category');
const logger = require('../../../config/logger');

exports.add = async (req, res) => {
    try {
        let data = req.body;

        // Check if category with the same name and parent details already exists
        let categoryExist = await service.findOne({
            name: data.name,
            status: { $in: ['active', 'inactive', 'deleted'] },
            parentDetails: data.parentDetails
        });

        if (categoryExist) {
            let catStatus = categoryExist.status;
            return utils.sendErrorResponse({ message: __(`CATEGORY_ALREADY_EXIST_AND_STATUS_IS_${catStatus.toUpperCase()}`), data: {} }, res);
        }

        data.parentId = data.parentDetails;

        // Create the new category
        let category = await service.createOne(data);

        // If the new category has a parent, update the parent's subCategories array
        if (data.parentDetails) {
            await service.findAndUpdate(
                { _id: data.parentDetails },
                { $push: { subCategories: category._id } }
            );
        }

        return utils.sendSuccessResponse({ message: __("CATEGORY_ADD_SUCCESS"), data: category }, res);
    }
    catch (error) {
        logger.error(req.logAction, "Category add error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Category controller";
        return utils.sendErrorResponse(error, res);
    }
}

exports.listWithPopulated = async (req, res) => {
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
            return utils.sendSuccessResponse({ message: __("CATEGORY_LIST_EMPTY"), data: [], count: 0 }, res);
        }
        return utils.sendSuccessResponse({ message: __("CATEGORY_LIST_SUCCESS"), data: aggregateList, count: count }, res);
    } catch (error) {
        logger.error(req.logAction, "category list error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "category controller";
        return utils.sendErrorResponse(error, res);
    }
};

exports.list = async (req, res) => {
    try {
        let data = req.body;

        const pageSize = data.limit || 10;
        const sortByField = data.orderBy || "createdAt";
        const sortOrder = parseInt(data.order) || -1;
        const pageNo = parseInt(data.pageNo) || 1;

        let query = {};

        if (data.fieldName && data.fieldValue) {
            query[data.fieldName] = { $regex: data.fieldValue || '', $options: 'i' };
        }

        if (data.search) {
            data.search = data.search.trim();
            query['$or'] = [
                { name: { $regex: data.search || '', $options: 'i' } },
                { status: { $regex: data.search || '', $options: 'i' } }
            ];
        }

        if (data.status) {
            query.status = data.status;
        }

        // // Check if parent category filter is applied
        // if (data.parentId) {
        //     query.parentId = data.parentId; // Assuming data.parentId contains the _id of the parent category
        // }else{
        //     query.parentId = null;
        //     query.parentDetails = null;
        // }

        // if (data.parentDetails) {
        //     query.parentDetails = data.parentDetails;
        // }

        const categories = await service.fetchCategoriesWithPagination(query, sortByField, sortOrder, pageNo, pageSize);

        if (categories.length === 0) {
            return utils.sendSuccessResponse({ message: __("CATEGORY_LIST_EMPTY"), data: [], count: 0 }, res);
        }

        return utils.sendSuccessResponse({ message: __("CATEGORY_LIST_SUCCESS"), data: categories, count: categories.length }, res);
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
        let category = await service.findOneAndPopulate({ _id: req.params._id, status: 'active' });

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