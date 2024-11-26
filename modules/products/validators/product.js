const Joi = require('joi');
const { validateSchema } = require('../../../validators/validator');
const logger = require('../../../config/logger');
const utils = require('../../../utils/globals');
const { objectId } = require('../../users/validators/custom.validation');

const add = (req, res, next) => {
    req.logAction = {
        uuid: req.uuid,
        apiModule: "product",
        apiHandler: "add"
    };
    try {
        logger.info(req.logAction, { REQUEST_BODY: req.body });

        const schema = Joi.object().keys({
            categoryId: Joi.string().custom(objectId, 'ObjectId validation').required(),
            buyer: Joi.string().custom(objectId, 'ObjectId validation').optional(),
            title: Joi.string().optional().allow(null, ''),
            description: Joi.string().optional().allow(null, ''),
            // price: Joi.number().required().min(0),
            currency: Joi.string().optional().default('USD'),
            currencySymbol: Joi.string().optional().default('$'),
            quantity: Joi.number().required().min(0),
            // priceEachQuantity: Joi.number().optional().min(0),
            images: Joi.array().items(Joi.string()).optional(),
            features: Joi.array().items(Joi.string()).optional(),
            bids: Joi.array().items(Joi.string().custom(objectId, 'ObjectId validation')).optional()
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
        apiModule: "product",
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
            categoryId: Joi.array().items(Joi.string()).optional(),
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

const BuyerOwnProductList = (req, res, next) => {
    req.logAction = {
        uuid: req.uuid,
        apiModule: "product",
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
            productAvailable: Joi.boolean().allow(null).optional(),
        });

        let validFields = validateSchema(req.body, schema);

        if (validFields) {
            return next();
        };

    } catch (error) {
        logger.error(req.logAction, "product personnel List validation Error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        return utils.sendErrorResponse({ message: __(error) }, res);
    }
};

const update = (req, res, next) => {
    req.logAction = {
        uuid: req.uuid,
        apiModule: "product",
        apiHandler: "update"
    };
    try {
        logger.info(req.logAction, { REQUEST_BODY: req.body, PATH_PARAMS: req.params });

        const schema = Joi.object().keys({
            _id: Joi.string().required(),
            categoryId: Joi.string().custom(objectId, 'ObjectId validation').optional(),
            buyer: Joi.string().custom(objectId, 'ObjectId validation').optional(),
            title: Joi.string().optional().allow(null, ''),
            description: Joi.string().optional().allow(null, ''),
            // price: Joi.number().optional().min(0),
            currency: Joi.string().optional().default('USD').valid('USD', 'EUR', 'GBP', 'INR'),
            currencySymbol: Joi.string().optional().default('$'),
            quantity: Joi.number().optional().min(0),
            // priceEachQuantity: Joi.number().optional().min(0),
            images: Joi.array().items(Joi.string().uri()).optional(),
            features: Joi.array().items(Joi.string()).optional(),
            bids: Joi.array().items(Joi.string().custom(objectId, 'ObjectId validation')).optional()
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
        apiModule: "product",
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
        apiModule: "product",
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


const productDetails = (req, res, next) => {
    req.logAction = {
        uuid: req.uuid,
        apiModule: "product",
        apiHandler: "Product-Details which is Buyer Added to Buy"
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

const trackYourOrder = (req, res, next) => {
    req.logAction = {
        uuid: req.uuid,
        apiModule: "product",
        apiHandler: "Product track Order Details"
    };
    try {
        logger.info(req.logAction, { REQUEST_BODY: req.body, PATH_PARAMS: req.params });
        const schema = Joi.object().keys({
            product: Joi.string().required(),
        });

        let validFields = validateSchema(req.body, schema);

        if (validFields) {
            return next();
        };

    } catch (error) {
        logger.error(req.logAction, "Product Track Order validation Error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        return utils.sendErrorResponse({ message: __(error) }, res);
    }
}

const historyProductDetails = (req, res, next) => {
    req.logAction = {
        uuid: req.uuid,
        apiModule: "product",
        apiHandler: "History of Product Details"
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
    }
    catch (error) {
        logger.error(req.logAction, "Product History validation Error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        return utils.sendErrorResponse({ message: __(error) }, res);
    }
}

module.exports = {
    add,
    list,
    update,
    detail,
    remove,
    productDetails,
    BuyerOwnProductList,
    trackYourOrder,
    historyProductDetails
};