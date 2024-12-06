const Joi = require('joi');
const { validateSchema } = require('../../../validators/validator');
const logger = require('../../../config/logger');
const utils = require('../../../utils/globals');

const add = (req, res, next) => {
    req.logAction = {
        uuid: req.uuid,
        apiModule: "Subscription Plan",
        apiHandler: "add"
    };
    try {
        logger.info(req.logAction, { REQUEST_BODY: req.body });
        const schema = Joi.object().keys({
            name: Joi.string().required(),
            description: Joi.string().optional(),
            // bidOfferPerDay: Joi.number().optional(),
            planType: Joi.string().required().valid('days', 'month', 'year'),
            totalBidOffer: Joi.number().required(),
            price: Joi.number().required(),
            status: Joi.string().optional(),
            dayCount: Joi.number().required(),
            currency: Joi.string().allow(null, "").optional(),
            currencySymbol: Joi.string().allow(null, "").optional(),
            stripeProductId: Joi.string().required(),
            stripePriceId: Joi.string().optional(),
        });
        let validFields = validateSchema(req.body, schema);
        if (validFields) {
            return next();
        };
    }
    catch (error) {
        logger.error(req.logAction, "Subscription Plan add validation error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        return utils.sendErrorResponse({ message: __(error) }, res);
    }
};

const list = (req, res, next) => {
    req.logAction = {
        uuid: req.uuid,
        apiModule: "Subscription Plan",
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
        logger.error(req.logAction, "Subscription Plan List validation Error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        return utils.sendErrorResponse({ message: __(error) }, res);
    }
};

const update = (req, res, next) => {
    req.logAction = {
        uuid: req.uuid,
        apiModule: "Subscription Plan",
        apiHandler: "update"
    };
    try {
        logger.info(req.logAction, { REQUEST_BODY: req.body, PATH_PARAMS: req.params });
        const schema = Joi.object().keys({
            _id: Joi.string().required(),
            name: Joi.string().optional().allow(null, ""),
            description: Joi.string().optional().allow(null, ""),
            // bidOfferPerDay: Joi.number().optional(),
            planType: Joi.string().optional().valid('days', 'month', 'year'),
            totalBidOffer: Joi.number().optional(),
            price: Joi.number().optional(),
            status: Joi.string().optional(),
            dayCount: Joi.number().optional(),
            currency: Joi.string().allow(null, "").optional(),
            currencySymbol: Joi.string().allow(null, "").optional(),
            stripeProductId: Joi.string().optional(),
            stripePriceId: Joi.string().optional(),
        });
        req.body._id = req.params._id;

        let validFields = validateSchema(req.body, schema);

        if (validFields) {
            return next();
        };

    } catch (error) {
        logger.error(req.logAction, "Subscription Plan update validation Error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        return utils.sendErrorResponse({ message: __(error) }, res);
    }
};

const detail = (req, res, next) => {
    req.logAction = {
        uuid: req.uuid,
        apiModule: "Subscription Plan",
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
        logger.error(req.logAction, "Subscription Plan details validation Error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        return utils.sendErrorResponse({ message: __(error) }, res);
    }
};

const remove = (req, res, next) => {
    req.logAction = {
        uuid: req.uuid,
        apiModule: "Subscription Plan",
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
        logger.error(req.logAction, "Subscription Plan remove validation Error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        return utils.sendErrorResponse({ message: __(error) }, res);
    }
};

const generatePaymentLink = (req, res, next) => {
    req.logAction = {
        uuid: req.uuid,
        apiModule: "Subscription Plan",
        apiHandler: "generate pay link"
    };
    try {
        logger.info(req.logAction, { REQUEST_BODY: req.body, PATH_PARAMS: req.params });
        const schema = Joi.object().keys({
            subscriptionPlanId: Joi.string().required(),
        });

        let validFields = validateSchema(req.body, schema);
        if (validFields) {
            return next();
        };

    } catch (error) {
        logger.error(req.logAction, "Subscription Plan buy validation Error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        return utils.sendErrorResponse({ message: __(error) }, res);
    }
};

const upgradeSubscription = (req, res, next) => {
    req.logAction = {
        uuid: req.uuid,
        apiModule: "Seller Upgrade Subscription",
        apiHandler: "upgrade subscription"
    };
    try {
        logger.info(req.logAction, { REQUEST_BODY: req.body });
        const schema = Joi.object().keys({
            subscriptionPlanId: Joi.string().required(),
        });
        let validFields = validateSchema(req.body, schema);
        if (validFields) {
            return next();
        };
    }
    catch (error) {
        logger.error(req.logAction, "Subscription Upgrade plan validation Error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        return utils.sendErrorResponse({ message: __(error) }, res);
    }
}

module.exports = {
    add,
    list,
    detail,
    remove,
    update,
    generatePaymentLink,
    upgradeSubscription
}