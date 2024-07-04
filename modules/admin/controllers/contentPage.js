'use strict'
const utils = require('../../../utils/globals');
const service = require('../services/contentPage');
const logger = require('../../../config/logger');

exports.add = async (req, res) => {
    try {
        let data = req.body;
        let alreadyExist = await service.findOne({ 
            name: data.name, 
            status: 'active' 
        });

        if(alreadyExist){
            return utils.sendErrorResponse({ message: __("PAGE_ALREADY_EXIST"), data: {} }, res);
        }
        data.status = "active"

        let result = await service.createOne(data);
        return utils.sendSuccessResponse({ message:__("PAGE_ADD_SUCCESS"), data: result }, res);
    } 
    catch (error) {
        logger.error(req.logAction, "Page add error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Page controller";
        return utils.sendErrorResponse(error, res);
    }
}

// this is the previous list function 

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
            }, {
                content: { $regex: data.search || '', $options: 'i' }
            }];
            
        }
        if(data.status){
            obj.status = data.status
        }
        else{
            obj.status = 'active'
        }
        let count = await service.countData(obj);
        let aggregateList = await service.aggregateList(obj, sortByField, sortOrder, pageNo, pageSize);
        if (aggregateList.length == 0) {
            return utils.sendSuccessResponse({ message: __("PAGE_LIST_EMPTY"), data: [], count: 0 }, res);
        };
        return utils.sendSuccessResponse({ message: __("PAGE_LIST_SUCCESS"), data: aggregateList, count: count }, res);
    }
    catch (error) {
        logger.error(req.logAction, "Page list error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Page controller";
        return utils.sendErrorResponse(error, res);
    }
}

// this is the updated list function which is accepting accept-language header

// exports.list = async (req, res) => {
//     try {
//         let data = req.body;

//         var pageSize = data.limit || 10;
//         var sortByField = data.orderBy || "createdAt";
//         var sortOrder = data.order || -1;
//         var pageNo = data.pageNo || 1;

//         // Get language code from request header
        
//         const lang = req.get('accept-language') || 'en'; 
//         let obj = {
//             languageCode: lang 
//         };

//         if (data.fieldName && data.fieldValue) {
//             obj[data.fieldName] = { $regex: data.fieldValue || '', $options: 'i' };
//         }

//         if (data.search) {
//             data.search = data.search.trim();
//             obj['$or'] = [
//                 { name: { $regex: data.search || '', $options: 'i' } },
//                 { content: { $regex: data.search || '', $options: 'i' } },
//                 { languageCode: { $regex: data.search || '', $options: 'i' } }
//             ];
//         }

//         if (data.status) {
//             obj.status = data.status;
//         } else {
//             obj.status = 'active';
//         }

//         let count = await service.countData(obj);
//         let aggregateList = await service.aggregateList(obj, sortByField, sortOrder, pageNo, pageSize);

//         if (aggregateList.length === 0) {
//             return utils.sendSuccessResponse({ message: __("PAGE_LIST_EMPTY"), data: [], count: 0 }, res);
//         }

//         return utils.sendSuccessResponse({ message: __("PAGE_LIST_SUCCESS"), data: aggregateList, count: count }, res);
//     } catch (error) {
//         logger.error(req.logAction, "Page list error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
//         error.error_description = "Page controller";
//         return utils.sendErrorResponse(error, res);
//     }
// }

exports.update = async (req, res) => {
    try {
        let data = req.body;

        let page = await service.findOne({ _id: req.params._id });

        if (!page) {
            return utils.sendErrorResponse({ message: __("PAGE_DOES_NOT_EXIST"), data: {} }, res);
        }
       
        let updatedResult = await service.findAndUpdate({_id: page._id},{$set: data});
        
        return utils.sendSuccessResponse({ message:__("PAGE_UPDATE_SUCCESS"), data: updatedResult }, res);
    } 
    catch (error) {
        logger.error(req.logAction, "Faq update error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Faq controller";
        return utils.sendErrorResponse(error, res);
    }
}

exports.detail = async (req, res) => {
    try {
        let page = await service.findOne({ "_id": req.params._id });
        if (!page) {
            return utils.sendErrorResponse({ message: __("PAGE_NOT_EXIST") });
        }
        return utils.sendSuccessResponse({ message:__("PAGE_DETAILS_SUCCESS"), data: page }, res);
    } 
    catch (error) {
        logger.error(req.logAction, "Page detail error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Page controller";
        return utils.sendErrorResponse(error, res);
    }
}

exports.remove = async (req, res) => {
    try {
        let page = await service.findOne({ "_id": req.params._id });
        if (!page) {
            return utils.sendErrorResponse({ message: __("PAGE_NOT_EXIST") });
        }
        let updatedPage = await service.findAndUpdate({
            "_id": req.params._id
        }, {
            status: "deleted"
        });
        return utils.sendSuccessResponse({ message:__("PAGE_REMOVE_SUCCESS"), data: updatedPage }, res);
    } 
    catch (error) {
        logger.error(req.logAction, "Page remove error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Page controller";
        return utils.sendErrorResponse(error, res);
    }
}

// exports.getPageByName = async (req, res) => {
//     try {
//         let page = await service.findOne({ "name": req.params.name });
//         if (!page) {
//             return utils.sendErrorResponse({ message: __("PAGE_NOT_EXIST") });
//         }
//         return res.render('page', { title: req.params.name.replace(/_/g, ' '), content: page.content });
//         // return utils.sendSuccessResponse({ message:__("PAGE_DETAILS_SUCCESS"), data: page.content }, res);
//     } 
//     catch (error) {
//         logger.error(req.logAction, "Page detail error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
//         error.error_description = "Page controller";
//         return utils.sendErrorResponse(error, res);
//     }
// }

exports.getPageByName = async (req, res) => {
    try {
        const { name } = req.params;
        const languageCode = req.headers['accept-language'] || 'en'; // Default to 'en' if header is not provided
        let page = await service.findOne({ "name": name, "languageCode": languageCode });

        if (!page) {
            return utils.sendErrorResponse({ message: __("PAGE_NOT_EXIST") }, res);
        }

        return res.render('page', { title: name.replace(/_/g, ' '), content: page.content, languageCode: languageCode });
        // return utils.sendSuccessResponse({ message:__("PAGE_DETAILS_SUCCESS"), data: page.content }, res);
    } 
    catch (error) {
        logger.error(req.logAction, "Page detail error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Page controller";
        return utils.sendErrorResponse(error, res);
    }
}