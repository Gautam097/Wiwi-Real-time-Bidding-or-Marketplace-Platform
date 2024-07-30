const Joi = require('joi');
const { validateSchema } = require('../../../validators/validator');
const logger = require('../../../config/logger');
const utils = require('../../../utils/globals');
const { objectId } = require('../../users/validators/custom.validation');
const { messaging } = require('firebase-admin');


const list = (req, res, next) => {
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
        logger.error(req.logAction, "Cards List validation Error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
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
// withDrawRequest

const withDrawRequest = (req, res, next) => {
    req.logAction = {
        uuid: req.uuid,
        apiModule : "payment",
        apiHandler : "withDraw"
    };
    try{
        logger.info(req.logAction, { REQUEST_BODY: req.body});
        const schema = Joi.object().keys({
            // userId, amount, currency, details
            amount : Joi.number().required(),
            currency : Joi.string().optional(),
            currencySymbol : Joi.string().optional(),
            details: Joi.string().optional()

        });

        let validFields = validateSchema(req.body, schema);

        if (validFields) {
            return next();
        };
    }
    catch(error) {
        logger.error(req.logAction, "WithDraw Request Error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        return utils.sendErrorResponse({ message: __(error) }, res);
    }
}

const updateWalletWithDraw = (req, res, next) => {
    req.logAction = {
        uuid: req.uuid,
        apiModule: "payment",
        apiHandler: "details"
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
        logger.error(req.logAction, "cards validation Error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        return utils.sendErrorResponse({ message: __(error) }, res);
    }
};

const payWithWalletValidate = (req,res, next)=>{
    req.logAction = {
        uuid : req.uuid,
        apiModule: "payment",
        apiHandler: "payWithWallet",
    };
    try{
        logger.info(req.logAction, { REQUEST_BODY: req.body, PATH_PARAMS: req.params});
        const schema = Joi.object.keys({

        });

        let validFields = validateSchema(req.params, schema);

        if(validFields){
            return next();
        }
    }
    catch(error){
        logger.error(req.logAction, "payWith Inbuilt Wallet", "ERROR"+ ":"+ error.message, "STACK"+":" + error.stack);
        return utils.sendErrorResponse({message: __(error)}, res);
    }
}

module.exports = {
    list,
    detail,
    remove,
    withDrawRequest,
    updateWalletWithDraw,
    payWithWalletValidate
};