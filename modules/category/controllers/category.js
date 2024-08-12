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
            return utils.sendErrorResponse({ message: __(`CATEGORY_ALREADY_EXIST`), data: {} }, res);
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

exports.listByParentId = async (req, res) => {
    try {
        const data = req.body;

        // Pagination and sorting
        const pageSize = data.limit || 10;
        const sortByField = data.orderBy || "createdAt";
        const sortOrder = data.order || -1;
        const pageNo = data.pageNo || 1;

        // Query object to filter data
        let obj = {};

        // Add parentId to the query object
        if (data.parentId) {
            obj.parentId = data.parentId;
        } 

        // Additional filters
        if (data.fieldName && data.fieldValue) {
            obj[data.fieldName] = { $regex: data.fieldValue || '', $options: 'i' };
        }

        if (data.search) {
            data.search = data.search.trim();
            obj['$or'] = [
                { name: { $regex: data.search || '', $options: 'i' } },
                { status: { $regex: data.search || '', $options: 'i' } }
            ];
        }

        // Filter by status, default to 'active'
        obj.status = data.status || 'active';

        // Count matching documents
        const count = await service.countData(obj);

        // Fetch the list of documents with pagination and sorting
        const aggregateList = await service.aggregateList(obj, sortByField, sortOrder, pageNo, pageSize);

        // If no documents found, return an empty list
        if (aggregateList.length === 0) {
            return utils.sendSuccessResponse({ message: __("CATEGORY_LIST_EMPTY"), data: [], count: 0 }, res);
        }

        // Return the list of documents with the count
        return utils.sendSuccessResponse({ message: __("CATEGORY_LIST_SUCCESS"), data: aggregateList, count }, res);
    } catch (error) {
        // Log the error and return an error response
        logger.error(req.logAction, "list by parentId error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "listByParentId controller";
        return utils.sendErrorResponse(error, res);
    }
};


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

        obj.status = data.status || 'active';

        if (data.parentId == null){
            obj.parentId = null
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

exports.adminListCategory = async (req, res) => {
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

        obj.status = data.status || 'active';

        let count = await service.countData(obj);
        let aggregateList = await service.aggregateListForAdmin(obj, sortByField, sortOrder, pageNo, pageSize);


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