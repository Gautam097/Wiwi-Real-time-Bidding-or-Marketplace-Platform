const Joi = require('joi');
const { password } = require('../../users/validators/custom.validation');
const { validateSchema } = require('../../../validators/validator');
const logger = require('../../../config/logger');
const utils = require('../../../utils/globals');

const login = (req, res, next) => {
    req.logAction = {
        uuid: req.uuid,
        apiModule: "admin",
        apiHandler: "login"
    };
    try {
        logger.info(req.logAction, { REQUEST_BODY: req.body });
        const schema = Joi.object().keys({
            email: Joi.string().required().email(),
            password: Joi.string().required().custom(password),
        });
        let validFields = validateSchema(req.body, schema);
        if (validFields) {
            return next();
        };
    }
    catch (error) {
        logger.error(req.logAction, "Admin login validation error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        return utils.sendErrorResponse({ message: __(error) }, res);
    }
};

const changePassword = (req, res, next) => {
    req.logAction = {
        uuid: req.uuid,
        apiModule: "admin",
        apiHandler: "changePassword"
    };
    try {
        logger.info(req.logAction, { REQUEST_BODY: req.body, REQUEST_PARAMS: req.params });
        const schema = Joi.object().keys({
            _id: Joi.string().required(),
            oldPassword: Joi.string().required().custom(password),
            newPassword: Joi.string().required().custom(password),
        });
        req.body._id = req.params._id;
        let validFields = validateSchema(req.body, schema);
        if (validFields) {
            return next();
        };
    }
    catch (error) {
        logger.error(req.logAction, "Admin change password validation error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        return utils.sendErrorResponse({ message: __(error) }, res);
    }
};

const addAdmin = (req, res, next) => {
    req.logAction = {
        uuid: req.uuid,
        apiModule: "admin",
        apiHandler: "addAdmin"
    };
    try {
        logger.info(req.logAction, { REQUEST_BODY: req.body });
        const schema = Joi.object().keys({
            name: Joi.string().required(),
            email: Joi.string().required().email(),
            mobileNumber: Joi.string().required(),
            password: Joi.string().required().custom(password),
        });
        let validFields = validateSchema(req.body, schema);
        if (validFields) {
            return next();
        };
    }
    catch (error) {
        logger.error(req.logAction, "Admin add validation error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        return utils.sendErrorResponse({ message: __(error) }, res);
    }
};

const editAdmin = (req, res, next) => {
    req.logAction = {
        uuid: req.uuid,
        apiModule: "admin",
        apiHandler: "editAdmin"
    };
    try {
        logger.info(req.logAction, { REQUEST_BODY: req.body, REQUEST_PARAMS: req.params });
        const schema = Joi.object().keys({
            _id: Joi.string().required(),
            name: Joi.string().optional(),
            mobileNumber: Joi.string().optional(),
            status: Joi.string().optional(),
            role: Joi.string().optional(),
        });
        req.body._id = req.params._id;
        let validFields = validateSchema(req.body, schema);
        if (validFields) {
            return next();
        };
    }
    catch (error) {
        logger.error(req.logAction, "Admin edit validation error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        return utils.sendErrorResponse({ message: __(error) }, res);
    }
};

const list = (req, res, next) => {
    req.logAction = {
        uuid: req.uuid,
        apiModule: "admin",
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
            fieldName: Joi.string().allow(null, '').optional(),
            fieldValue: Joi.string().allow(null, '').optional(),
            status: Joi.string().allow(null, '').optional(),
            role : Joi.string().allow(null, '').optional(),
        });

        let validFields = validateSchema(req.body, schema);
        if (validFields) {
            return next();
        };
    }
    catch (error) {
        logger.error(req.logAction, "Admin list get validation error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        return utils.sendErrorResponse({ message: __(error) }, res);
    }
};

module.exports = {
    login,
    changePassword,
    addAdmin,
    editAdmin,
    list
};