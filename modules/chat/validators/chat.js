const Joi = require('joi');
const { validateSchema } = require('../../../validators/validator');
const logger = require('../../../config/logger');
const utils = require('../../../utils/globals');

const list = (req, res, next) => {
    req.logAction = {
        uuid: req.uuid,
        apiModule: "Chat",
        apiHandler: "list"
    };
    try {

        logger.info(req.logAction, { REQUEST_BODY: req.body });
        const schema = Joi.object().keys({
            search: Joi.string().optional(),
            pageNo: Joi.number().required(),
            limit: Joi.number().required(),
            orderBy: Joi.string().required(),
            order: Joi.number().required(),
            fieldName: Joi.string().optional(),
            fieldValue: Joi.string().optional(),
            status: Joi.string().optional(),
            sellerId: Joi.string().optional(),
            buyerId: Joi.string().optional(),
        });

        let validFields = validateSchema(req.body, schema);

        if (validFields) {
            return next();
        };

    } catch (error) {
        logger.error(req.logAction, "Bids List validation Error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        return utils.sendErrorResponse({ message: __(error) }, res);
    }
};

const messageList = (req, res, next) => {
    req.logAction = {
        uuid: req.uuid,
        apiModule: "Chat Messages",
        apiHandler: "list"
    };
    try {

        logger.info(req.logAction, { REQUEST_BODY: req.body });
        const schema = Joi.object().keys({
            search: Joi.string().optional(),
            pageNo: Joi.number().required(),
            limit: Joi.number().required(),
            orderBy: Joi.string().required(),
            order: Joi.number().required(),
            fieldName: Joi.string().optional(),
            fieldValue: Joi.string().optional(),
            chatId: Joi.string().optional(),
            sellerId: Joi.string().optional(),
            buyerId: Joi.string().optional(),
            productId: Joi.string().optional(),
        });

        let validFields = validateSchema(req.body, schema);

        if (validFields) {
            return next();
        };

    } catch (error) {
        logger.error(req.logAction, "Bids List validation Error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        return utils.sendErrorResponse({ message: __(error) }, res);
    }
};



module.exports = {
    list,
    messageList,
};