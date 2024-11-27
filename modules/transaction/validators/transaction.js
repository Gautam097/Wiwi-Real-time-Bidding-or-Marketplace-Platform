const Joi = require('joi');
const { validateSchema } = require('../../../validators/validator');
const logger = require('../../../config/logger');
const utils = require('../../../utils/globals');

const transactionList = (req, res, next) => {
    req.logAction = {
        uuid: req.uuid,
        apiModule: "payment",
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
            type: Joi.string().allow(null, '').optional(),
        });

        let validFields = validateSchema(req.body, schema);

        if (validFields) {
            return next();
        };

    } catch (error) {
        logger.error(req.logAction, "Transaction List validation Error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        return utils.sendErrorResponse({ message: __(error) }, res);
    }
};

const detail = (req, res, next) => {
    req.logAction = {
        uuid: req.uuid,
        apiModule: "payment",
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
        logger.error(req.logAction, "Detail of Transaction validation Error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        return utils.sendErrorResponse({ message: __(error) }, res);
    }
};

const remove = (req, res, next) => {
    req.logAction = {
        uuid: req.uuid,
        apiModule: "payment",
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
        logger.error(req.logAction, "cards validation Error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        return utils.sendErrorResponse({ message: __(error) }, res);
    }
};

const proceedCheckout = (req, res, next) => {
    req.logAction = {
        uuid: req.uuid,
        apiModule: "Stripe Transaction",
        apiHandler: "pay for products"
    };
    try {
        logger.info(req.logAction, { REQUEST_BODY: req.body, REQUEST_PARAMS: req.params });

        // Validation schema for req.body
        const bodySchema = Joi.object().keys({
            successUrl: Joi.string().optional(),
            cancelUrl: Joi.string().optional(),
            email: Joi.string().email().optional(),
            amount: Joi.number().optional(),
            userAddress: Joi.string().optional(),
        });

        // Validation schema for req.params
        const paramsSchema = Joi.object().keys({
            orderId: Joi.string().required()
        });

        // Validate req.body
        const validBodyFields = validateSchema(req.body, bodySchema);
        if (!validBodyFields) {
            return; // If validation fails, validation error is already handled inside validateSchema function.
        }

        // Validate req.params
        const validParamsFields = validateSchema(req.params, paramsSchema);
        if (!validParamsFields) {
            return; // If validation fails, validation error is already handled inside validateSchema function.
        }

        return next();
    }
    catch (error) {
        logger.error(req.logAction, "Create payment link using this validation", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        return utils.sendErrorResponse({ message: __(error.message) }, res);
    }
}

const UpdatedProceedCheckout = (req, res, next) => {
    req.logAction = {
        uuid: req.uuid,
        apiModule: "Stripe Transaction",
        apiHandler: "pay for products"
    };
    try {
        logger.info(req.logAction, { REQUEST_BODY: req.body, REQUEST_PARAMS: req.params });

        // Validation schema for req.body
        const bodySchema = Joi.object().keys({
            successUrl: Joi.string().optional(),
            cancelUrl: Joi.string().optional(),
            email: Joi.string().email().optional(),
            amount: Joi.number().optional(),
            userAddress: Joi.string().optional(),
            description: Joi.string().optional(),
        });

        // Validation schema for req.params
        const paramsSchema = Joi.object().keys({
            bidId: Joi.string().required()
        });

        // Validate req.body
        const validBodyFields = validateSchema(req.body, bodySchema);
        if (!validBodyFields) {
            return; // If validation fails, validation error is already handled inside validateSchema function.
        }

        // Validate req.params
        const validParamsFields = validateSchema(req.params, paramsSchema);
        if (!validParamsFields) {
            return; // If validation fails, validation error is already handled inside validateSchema function.
        }

        return next();
    }
    catch (error) {
        logger.error(req.logAction, "Create payment link using this validation", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        return utils.sendErrorResponse({ message: __(error.message) }, res);
    }
}

module.exports = {
    transactionList,
    detail,
    remove,
    proceedCheckout,
    UpdatedProceedCheckout
};