const Joi = require('joi');
const { validateSchema } = require('../../../validators/validator');
const logger = require('../../../config/logger');
const utils = require('../../../utils/globals');

const transactionList = (req, res, next) => {
    req.logAction = {
        uuid: req.uuid,
        apiModule: "transaction/wallet",
        apiHandler: "list of wallet transaction"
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
        logger.error(req.logAction, "Wallet Transaction List validation Error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        return utils.sendErrorResponse({ message: __(error) }, res);
    }
};

const detail = (req, res, next) => {
    req.logAction = {
        uuid: req.uuid,
        apiModule: "transaction/wallet",
        apiHandler: "details of Wallet"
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
        logger.error(req.logAction, "Detail of Wallet Transaction Error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        return utils.sendErrorResponse({ message: __(error) }, res);
    }
};

const withDrawRequest = (req, res, next) => {
    req.logAction = {
        uuid: req.uuid,
        apiModule: "transaction/wallet",
        apiHandler: "withdrawal Request"
    };

    try {
        logger.info(req.logAction, { REQUEST_BODY: req.body });

        // Define the Joi schema for validation
        const schema = Joi.object().keys({
            // The amount should be a positive number, not equal to zero, and required
            amount: Joi.number().positive().not(0).required().messages({
                'number.base': 'Amount should be a number',
                'number.positive': 'Amount should be a positive number',
                'number.not': 'Amount should not be equal to zero',
                'any.required': 'Amount is required'
            }),

            // Currency is an optional string, but if provided, it should be a valid string
            currency: Joi.string().optional().messages({
                'string.base': 'Currency should be a string'
            }),

            // Currency Symbol is also optional but should be a valid string if provided
            currencySymbol: Joi.string().optional().messages({
                'string.base': 'Currency symbol should be a string'
            }),

            // Details is an optional field, and if provided, it should be a string
            details: Joi.string().optional().messages({
                'string.base': 'Details should be a string'
            })
        });

        // Validate the schema against the request body
        let validFields = validateSchema(req.body, schema);

        if (validFields) {
            return next();
        }

    } catch (error) {
        logger.error(req.logAction, "Withdraw Request Creation Error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        return utils.sendErrorResponse({ message: __(error) }, res);
    }
};

const updateWithDrawRequest = (req, res, next) => {
    req.logAction = {
        uuid: req.uuid,
        apiModule: "transaction/wallet",
        apiHandler: "Update Withdrawal Request"
    };
    try {
        logger.info(req.logAction, { REQUEST_BODY: req.body, PATH_PARAMS: req.params });
        const schema = Joi.object().keys({
            _id: Joi.string().required(),
            status: Joi.string().optional(),
        });

        let validFields = validateSchema(req.params, schema);

        if (validFields) {
            return next();
        };

    } catch (error) {
        logger.error(req.logAction, "WithDrawal update validation Error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        return utils.sendErrorResponse({ message: __(error) }, res);
    }
};

const list = (req, res, next) => {
    req.logAction = {
        uuid: req.uuid,
        apiModule: "transaction/wallet",
        apiHandler: "list Of withDrawal Request"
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
        logger.error(req.logAction, "WithDrawal List validation Error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        return utils.sendErrorResponse({ message: __(error) }, res);
    }
};

const sellerTransactionList = (req, res, next) => {
    req.logAction = {
        uuid: req.uuid,
        apiModule: "transaction/wallet",
        apiHandler: "Seller Own Transaction Request"
    };
    try {
        logger.info(req.logAction, { REQUEST_BODY: req.body });

        const schema = Joi.object().keys({
            search: Joi.string().allow(null, '').optional(), // Optional search field
            pageNo: Joi.number().integer().min(1).required(), // Ensure pageNo is a positive integer
            limit: Joi.number().integer().min(1).required(), // Ensure limit is a positive integer
            orderBy: Joi.string().valid("createdAt", "updatedAt").required(), // Only allow valid fields for ordering
            order: Joi.number().valid(-1, 1).required(), // Ensure order is either -1 (descending) or 1 (ascending)
            status: Joi.string().allow(null, '').optional(), // Optional status filter
            type: Joi.alternatives().try(
                Joi.string().valid("DEPOSITED", "WITHDRAWAL", "EXPENDITURE", "EARNING", "REFUND", "WITHDRAWAL_REJECTED").optional(),
                Joi.array().items(Joi.string().valid("DEPOSITED", "WITHDRAWAL", "EXPENDITURE", "EARNING", "REFUND", "WITHDRAWAL_REJECTED")).optional()
            ), // type can be a string or an array of valid types
        });

        let validFields = validateSchema(req.body, schema);

        if (validFields) {
            return next();
        };

    } catch (error) {
        logger.error(req.logAction, "Seller Transaction List validation Error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        return utils.sendErrorResponse({ message: __(error) }, res);
    }
};

const sellerEarningValidate = (req, res, next) => {
    req.logAction = {
        uuid: req.uuid,
        apiModule: "transaction",
        apiHandler: "Seller Earning Transaction List"
    };
    try {

        logger.info(req.logAction, { REQUEST_BODY: req.body });

        const schema = Joi.object().keys({
            year: Joi.number().allow(null, '').optional(),
        });

        let validFields = validateSchema(req.body, schema);

        if (validFields) {
            return next();
        };

    }
    catch (error) {
        logger.error(req.logAction, "Seller Transaction List validation Error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        return utils.sendErrorResponse({ message: __(error) }, res);
    }
}

module.exports = {
    transactionList,
    detail,
    withDrawRequest,
    updateWithDrawRequest,
    list,
    sellerTransactionList,
    sellerEarningValidate
};