const Joi = require('joi');
const { validateSchema } = require('../../../validators/validator');
const logger = require('../../../config/logger');
const utils = require('../../../utils/globals');

const addBankAccount = (req, res, next) => {
    req.logAction = {
        uuid: req.uuid,
        apiModule: "bankAccount",
        apiHandler: "addBankAccount"
    };
    try {
        logger.info(req.logAction, { REQUEST_BODY: req.body });

        // Define validation schema for bank account
        const schema = Joi.object().keys({
            // userId: Joi.string().required().regex(/^[0-9a-fA-F]{24}$/).messages({
            //     'string.pattern.base': 'Invalid userId format.',
            //     'string.empty': 'userId is required.',
            // }),
            accountHolderName: Joi.string().required().messages({
                'string.empty': 'Account Holder Name is required.',
            }),
            accountNumber: Joi.string().required().messages({
                'string.empty': 'Account Number is required.',
            }),
            bankName: Joi.string().required().messages({
                'string.empty': 'Bank Name is required.',
            }),
            ifscCode: Joi.string().required().messages({
                'string.empty': 'IFSC Code is required.',
            }),
            branchName: Joi.string().required().messages({
                'string.empty': 'Branch Name is required.',
            }),
            setDefaultBank: Joi.boolean().default(false),
            accountType: Joi.string()
                .valid('Savings', 'Current', 'Salary', 'Fixed')
                .required()
                .messages({
                    'any.only': 'Account Type must be one of Savings, Current, Salary, or Fixed.',
                    'string.empty': 'Account Type is required.',
                }),
        });

        // Validate the request body against the schema
        let validFields = validateSchema(req.body, schema);
        if (validFields) {
            return next();
        }
    } catch (error) {
        logger.error(req.logAction, "Bank Account add validation error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        return utils.sendErrorResponse({ message: __(error) }, res);
    }
};

const list = (req, res, next) => {
    req.logAction = {
        uuid: req.uuid,
        apiModule: "faq",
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

    } catch (error) {
        logger.error(req.logAction, "faq List validation Error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        return utils.sendErrorResponse({ message: __(error) }, res);
    }
};

const update = (req, res, next) => {
    req.logAction = {
        uuid: req.uuid,
        apiModule: "faq",
        apiHandler: "update"
    };
    try {
        logger.info(req.logAction, { REQUEST_BODY: req.body, PATH_PARAMS: req.params });
        const schema = Joi.object().keys({
            _id: Joi.string().required().regex(/^[0-9a-fA-F]{24}$/).messages({
                'string.pattern.base': 'Invalid ID format.',
                'string.empty': '_id is required to update the bank account.',
            }),
            accountHolderName: Joi.string().optional().allow(null),
            accountNumber: Joi.string().optional().allow(null),
            bankName: Joi.string().optional().allow(null),
            ifscCode: Joi.string().optional().allow(null),
            branchName: Joi.string().optional().allow(null),
            setDefaultBank: Joi.boolean().optional(),
            accountType: Joi.string()
                .valid('Savings', 'Current', 'Salary', 'Fixed')
                .optional()
                .messages({
                    'any.only': 'Account Type must be one of Savings, Current, Salary, or Fixed.',
                }),
        });
        req.body._id = req.params._id;
        let validFields = validateSchema(req.body, schema);

        if (validFields) {
            return next();
        };

    } catch (error) {
        logger.error(req.logAction, "faq update validation Error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        return utils.sendErrorResponse({ message: __(error) }, res);
    }
};

const detail = (req, res, next) => {
    req.logAction = {
        uuid: req.uuid,
        apiModule: "faq",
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
        logger.error(req.logAction, "faq details validation Error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        return utils.sendErrorResponse({ message: __(error) }, res);
    }
};

const remove = (req, res, next) => {
    req.logAction = {
        uuid: req.uuid,
        apiModule: "faq",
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
        logger.error(req.logAction, "faq remove validation Error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        return utils.sendErrorResponse({ message: __(error) }, res);
    }
};

module.exports = {
    addBankAccount,
    list,
    update,
    detail,
    remove
};