const Joi = require('joi');
const { validateSchema } = require('./../../../validators/validator');
const logger = require('../../../config/logger');
const utils = require('../../../utils/globals');

const submitContact = (req, res, next) => {
    req.logAction = {
        uuid: req.uuid,
        apiModule: "ContactUs",
        apiHandler: "submitForm"
    };
    try {
        logger.info(req.logAction, { REQUEST_BODY: req.body });
        const schema = Joi.object().keys({
            name: Joi.string().required(),
            email: Joi.string().required(),
            description : Joi.string().required(),
        });
        let validFields = validateSchema(req.body, schema);
        if (validFields) {
            return next();
        };
    } 
    catch (error) {
        logger.error(req.logAction, "Contactus Form validation error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        return utils.sendErrorResponse({ message: __(error) }, res);
    }
};

const list = (req, res, next) => {
    req.logAction = {
        uuid: req.uuid,
        apiModule: "ContactUs",
        apiHandler: "list"
    };
    try {
        logger.info(req.logAction, { REQUEST_BODY: req.body });
        const schema = Joi.object().keys({
            search: Joi.string().allow(null, '').optional(),
            pageNo: Joi.number().required(),
            limit: Joi.number().required(),
            orderBy: Joi.string().required(),
            order: Joi.number().required()
        });

        let validFields = validateSchema(req.body, schema);
        if (validFields) {
            return next();
        };
    } 
    catch (error) {
        logger.error(req.logAction, "ContactUs list get validation error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        return utils.sendErrorResponse({ message: __(error) }, res);
    }
};


module.exports = {
    submitContact,
    list
};