'use strict'
const utils = require('../../../utils/globals');
const service = require('../services/contact');
const logger = require('../../../config/logger');
const emailService = require('../../../lib/ses');

exports.submitContactForm = async(req, res) => {
    try {
        let data = req.body;

        data.userId = req.user._id;

        let result = await service.createOne(data);

        // Uncomment this block to send email
        // await emailService.sendEmail(data.email, 
        //     'Wiwi Services Contact You', 
        //     `A new message has been received from ${data.name} (${data.email}): ${data.description}`
        // );

        return utils.sendSuccessResponse({ message: __("CONTACTUS_FORM_SUBMITTED"), data: result }, res);
    } catch (error) {
        logger.error(req.logAction, "ContactUs Form submit error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "contactUs create controller";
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
                "subject": { $regex: data.search || '', $options: 'i' }
            }, {
                "description": { $regex: data.search || '', $options: 'i' }
            }];
        }
        let count = await service.countData(obj);
        
        let aggregateList = await service.aggregateList(obj, sortByField, sortOrder, pageNo, pageSize);
        if (aggregateList.length == 0) {
            return utils.sendSuccessResponse({ message: __("CONTACTUS_FORM_LIST_EMPTY"), data: [], count: 0 }, res);
        };
        return utils.sendSuccessResponse({ message: __("CONTACTUS_FORM_LIST_SUCCESS"), data: aggregateList, count: count }, res);
    }
    catch (error) {
        logger.error(req.logAction, "ContactUs list error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "ContactUs list controller";
        utils.sendErrorResponse(error, res);
    }
}