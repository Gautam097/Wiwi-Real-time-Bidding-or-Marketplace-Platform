const Joi = require('joi');
const { validateSchema } = require('../../../validators/validator');
const logger = require('../../../config/logger');
const utils = require('../../../utils/globals');

const list = (req, res, next) => {
    req.logAction = {
        uuid: req.uuid,
        apiModule: "notification",
        apiHandler: "list"
    };
    try {

        logger.info(req.logAction, { REQUEST_BODY: req.body });
        const schema = Joi.object().keys({
            search: Joi.string().allow(null, '').optional(),
            pageNo: Joi.number().required(),
            limit: Joi.number().required(),
            orderBy: Joi.string().required(),
            order: Joi.number().required(),
            status: Joi.string().allow(null, '').optional(),
            read: Joi.boolean().allow(null, '').optional(),
        });

        let validFields = validateSchema(req.body, schema);

        if (validFields) {
            return next();
        };

    } catch (error) {
        logger.error(req.logAction, "Notification List validation Error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        return utils.sendErrorResponse({ message: __(error) }, res);
    }
};

const markAsRead = (req, res, next) => {
    req.logAction = {
        uuid: req.uuid,
        apiModule: "notification",
        apiHandler: "markAsRead"
    };
    try {
        logger.info(req.logAction, { REQUEST_BODY: req.body, PATH_PARAMS: req.params });

        const schema = Joi.object().keys({
            _id: Joi.string().required(),
            read: Joi.boolean().optional().valid(true, false),
        })

        req.body._id = req.params._id;
        let validFields = validateSchema(req.body, schema);

        if (validFields) {
            return next();
        };

    }
    catch (error) {
        logger.error(req.logAction, "Notification Update Mark as Read validation Error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        return utils.sendErrorResponse({ message: __(error) }, res);
    }
}

const deleteNotification = (req, res, next) => {
    req.logAction = {
        uuid: req.uuid,
        apiModule: "Notification",
        apiHandler: "remove"
    };
    try {
        logger.info(req.logAction, { REQUEST_BODY: req.body, PATH_PARAMS: req.params });
        const schema = Joi.object().keys({
            _id: Joi.string().required(),
        });

        let validFields = validateSchema(req.params, schema);

        if (validFields) {
            return next();
        };

    } catch (error) {
        logger.error(req.logAction, "Notification remove validation Error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        return utils.sendErrorResponse({ message: __(error) }, res);
    }
}

module.exports = {
    list,
    markAsRead,
    deleteNotification
};