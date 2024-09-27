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
        apiHandler: "withDrawal Request"
    };
    try {
        logger.info(req.logAction, { REQUEST_BODY: req.body });
        const schema = Joi.object().keys({
            // userId, amount, currency, details
            amount: Joi.number().required(),
            currency: Joi.string().optional(),
            currencySymbol: Joi.string().optional(),
            details: Joi.string().optional()

        });

        let validFields = validateSchema(req.body, schema);

        if (validFields) {
            return next();
        };
    }
    catch (error) {
        logger.error(req.logAction, "WithDraw Request Creation Error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        return utils.sendErrorResponse({ message: __(error) }, res);
    }
}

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
        apiHandler: "Seller Own Trasaction Request"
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
        logger.error(req.logAction, "Seller Transaction List validation Error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        return utils.sendErrorResponse({ message: __(error) }, res);
    }
}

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