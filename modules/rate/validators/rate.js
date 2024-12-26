const Joi = require('joi');
const { validateSchema } = require('../../../validators/validator');
const logger = require('../../../config/logger');
const utils = require('../../../utils/globals');

const createRating = (req, res, next) => {
    req.logAction = {
        uuid: req.uuid,
        apiModule: "Rating",
        apiHandler: "add"
    };
    try {
        logger.info(req.logAction, { REQUEST_BODY: req.body });

        const schema = Joi.object().keys({
            ratedBy: Joi.string().optional(),
            ratedTo: Joi.string().required(),
            productId: Joi.string().required(),
            rating: Joi.number().required(),
            comments: Joi.string().required(),
        });

        let validFields = validateSchema(req.body, schema);
        if (validFields) {
            return next();
        };
    }
    catch (error) {
        logger.error(req.logAction, "product add validation error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        return utils.sendErrorResponse({ message: __(error) }, res);
    }
};

const list = (req, res, next) => {
    req.logAction = {
        uuid: req.uuid,
        apiModule: "Rating",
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
            status: Joi.string().allow(null, '').optional()
        });

        let validFields = validateSchema(req.body, schema);

        if (validFields) {
            return next();
        };

    } catch (error) {
        logger.error(req.logAction, "product List validation Error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        return utils.sendErrorResponse({ message: __(error) }, res);
    }
};

const update = (req, res, next) => {
    req.logAction = {
        uuid: req.uuid,
        apiModule: "Rating",
        apiHandler: "update"
    };
    try {
        logger.info(req.logAction, { REQUEST_BODY: req.body, PATH_PARAMS: req.params });

        const schema = Joi.object().keys({
            _id: Joi.string().required(),
            ratedBy: Joi.string().optional(),
            ratedTo: Joi.string().optional(),
            productId: Joi.string().optional(),
            rating: Joi.number().optional(),
            comments: Joi.string().optional(),

        });
        req.body._id = req.params._id;

        let validFields = validateSchema(req.body, schema);

        if (validFields) {
            return next();
        };

    } catch (error) {
        logger.error(req.logAction, "product validation Error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        return utils.sendErrorResponse({ message: __(error) }, res);
    }
};

const detail = (req, res, next) => {
    req.logAction = {
        uuid: req.uuid,
        apiModule: "Rating",
        apiHandler: "details"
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
        logger.error(req.logAction, "product validation Error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        return utils.sendErrorResponse({ message: __(error) }, res);
    }
};

const remove = (req, res, next) => {
    req.logAction = {
        uuid: req.uuid,
        apiModule: "Rating",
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
        logger.error(req.logAction, "product validation Error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        return utils.sendErrorResponse({ message: __(error) }, res);
    }
};

module.exports = {
    createRating,
    list,
    update,
    detail,
    remove
};