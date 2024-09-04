const Joi = require('joi');
const { validateSchema } = require('../../../validators/validator');
const logger = require('../../../config/logger');
const utils = require('../../../utils/globals');

const add = (req, res, next) => {
    req.logAction = {
        uuid: req.uuid,
        apiModule: "Landing Page",
        apiHandler: "add"
    };
    try {
        logger.info(req.logAction, { REQUEST_BODY: req.body });

        const schema = Joi.object({
            languageId: Joi.string().optional().allow(null),
            languageCode: Joi.string().valid('en', 'es').default('en').optional(),
            logo: Joi.string().optional(),
            appleStoreLink: Joi.string().uri().optional(),
            googlePlayStoreLink: Joi.string().uri().optional(),
            sectionFirst: Joi.object({
                title: Joi.string().optional(),
                subTitle: Joi.string().optional(),
                desc: Joi.string().optional(),
                logo: Joi.string().optional(),
                status: Joi.string().valid('active', 'inactive').optional(),
                SocialLinks: Joi.array().items(Joi.object({
                    logo: Joi.string().optional(),
                    links: Joi.string().uri().optional(),
                    name: Joi.string().optional(),
                    _id: Joi.string().optional(),
                })).optional(),
            }).optional(),
            sectionSecond: Joi.object({
                title: Joi.string().optional().allow(null),
                desc: Joi.string().optional(),
                status: Joi.string().valid('active', 'inactive').optional(),
                card: Joi.array().items(Joi.object({
                    logo: Joi.string().optional(),
                    title: Joi.string().optional(),
                    desc: Joi.string().optional(),
                    _id: Joi.string().optional(),
                })).optional(),
            }).optional(),
            sectionThird: Joi.object({
                title: Joi.string().optional(),
                subTitle: Joi.string().optional(),
                desc: Joi.string().optional(),
                status: Joi.string().valid('active', 'inactive').optional(),
                btnlink: Joi.string().uri().optional(),
                logo: Joi.string().optional(),
            }).optional(),
            sectionFourth: Joi.object({
                title: Joi.string().optional(),
                subtitle: Joi.string().optional(),
                desc: Joi.string().optional(),
                logo: Joi.string().optional(),
                status: Joi.string().valid('active', 'inactive').optional(),
                featureList: Joi.array().items(Joi.object({
                    title: Joi.string().optional(),
                    desc: Joi.string().optional(),
                    _id: Joi.string().optional(),
                })).optional(),
                learnMore: Joi.string().uri().optional(),
            }).optional(),
            sectionFifth: Joi.object({
                title: Joi.string().optional(),
                logo: Joi.string().optional(),
                status: Joi.string().valid('active', 'inactive').optional(),
            }).optional(),
            sectionSixth: Joi.object({
                logo: Joi.string().optional(),
                status: Joi.string().valid('active', 'inactive').optional(),
                title: Joi.string().optional().allow(null),
                subTitle: Joi.string().optional().allow(null),
                sideLogo: Joi.string().optional().allow(null),
            }).optional(),
            footer: Joi.object({
                privacyPolicyLink: Joi.string().uri().optional(),
                termAndConditionLink: Joi.string().uri().optional(),
                desc: Joi.string().optional(),
                status: Joi.string().valid('active', 'inactive').optional(),
            }).optional()
        });

        let validFields = validateSchema(req.body, schema);

        if (validFields) {
            return next();
        };

    } catch (error) {
        logger.error(req.logAction, "Landing Page add validation error", "ERROR: " + error.message, "STACK: " + error.stack);
        return utils.sendErrorResponse({ message: error.message }, res);
    }
};

const list = (req, res, next) => {
    req.logAction = {
        uuid: req.uuid,
        apiModule: "Landing page",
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
        logger.error(req.logAction, "Landing Page List validation error", "ERROR: " + error.message, "STACK: " + error.stack);
        return utils.sendErrorResponse({ message: error.message }, res);
    }
};

const update = (req, res, next) => {
    req.logAction = {
        uuid: req.uuid,
        apiModule: "Landing page",
        apiHandler: "update"
    };
    try {
        logger.info(req.logAction, { REQUEST_BODY: req.body });
        const schema = Joi.object({
            languageId: Joi.string().optional().allow(null),
            languageCode: Joi.string().valid('en', 'es').default('en').optional(),
            logo: Joi.string().optional(),
            appleStoreLink: Joi.string().uri().optional(),
            googlePlayStoreLink: Joi.string().uri().optional(),
            sectionFirst: Joi.object({
                title: Joi.string().optional(),
                subTitle: Joi.string().optional(),
                desc: Joi.string().optional(),
                logo: Joi.string().optional(),
                status: Joi.string().valid('active', 'inactive').optional(),
                SocialLinks: Joi.array().items(Joi.object({
                    logo: Joi.string().optional(),
                    links: Joi.string().uri().optional(),
                    name: Joi.string().optional(),
                    _id: Joi.string().optional(),
                })).optional(),
            }).optional(),
            sectionSecond: Joi.object({
                title: Joi.string().optional(),
                desc: Joi.string().optional(),
                status: Joi.string().valid('active', 'inactive').optional(),
                card: Joi.array().items(Joi.object({
                    logo: Joi.string().optional(),
                    title: Joi.string().optional(),
                    desc: Joi.string().optional(),
                    _id: Joi.string().optional(),
                })).optional(),
            }).optional(),
            sectionThird: Joi.object({
                title: Joi.string().optional(),
                subTitle: Joi.string().optional(),
                desc: Joi.string().optional(),
                status: Joi.string().valid('active', 'inactive').optional(),
                btnlink: Joi.string().uri().optional(),
                logo: Joi.string().optional(),
            }).optional(),
            sectionFourth: Joi.object({
                title: Joi.string().optional(),
                subtitle: Joi.string().optional(),
                desc: Joi.string().optional(),
                logo: Joi.string().optional(),
                status: Joi.string().valid('active', 'inactive').optional(),
                featureList: Joi.array().items(Joi.object({
                    title: Joi.string().optional(),
                    desc: Joi.string().optional(),
                    _id: Joi.string().optional(),
                })).optional(),
                learnMore: Joi.string().uri().optional(),
            }).optional(),
            sectionFifth: Joi.object({
                title: Joi.string().optional(),
                logo: Joi.string().optional(),
                status: Joi.string().valid('active', 'inactive').optional(),
            }).optional(),
            sectionSixth: Joi.object({
                logo: Joi.string().optional(),
                status: Joi.string().valid('active', 'inactive').optional(),
                title: Joi.string().optional().allow(null),
                subTitle: Joi.string().optional().allow(null),
                sideLogo: Joi.string().optional().allow(null),
            }).optional(),
            footer: Joi.object({
                privacyPolicyLink: Joi.string().uri().optional(),
                termAndConditionLink: Joi.string().uri().optional(),
                desc: Joi.string().optional(),
                status: Joi.string().valid('active', 'inactive').optional(),
            }).optional()
        });

        let validFields = validateSchema(req.body, schema);

        if (validFields) {
            return next();
        };

    } catch (error) {
        logger.error(req.logAction, "content page Update validation Error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        return utils.sendErrorResponse({ message: __(error) }, res);
    }
};

const detail = (req, res, next) => {
    req.logAction = {
        uuid: req.uuid,
        apiModule: "Landing page",
        apiHandler: "details"
    };
    try {
        logger.info(req.logAction, { REQUEST_BODY: req.body, PATH_PARAMS: req.params });
        const schema = Joi.object().keys({
            _id: Joi.string().optional(),
        });

        let validFields = validateSchema(req.params, schema);

        if (validFields) {
            return next();
        };

    } catch (error) {
        logger.error(req.logAction, "Landing page details validation Error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        return utils.sendErrorResponse({ message: __(error) }, res);
    }
};

const remove = (req, res, next) => {
    req.logAction = {
        uuid: req.uuid,
        apiModule: "Landing page",
        apiHandler: "remove"
    };
    try {
        logger.info(req.logAction, { REQUEST_BODY: req.body, PATH_PARAMS: req.params });
        const schema = Joi.object().keys({
            _id: Joi.string().optional(),
        });

        let validFields = validateSchema(req.params, schema);

        if (validFields) {
            return next();
        };

    } catch (error) {
        logger.error(req.logAction, "Landing page remove validation Error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        return utils.sendErrorResponse({ message: __(error) }, res);
    }
};

const getPageByName = (req, res, next) => {
    req.logAction = {
        uuid: req.uuid,
        apiModule: "Landing page",
        apiHandler: "getPageByName"
    };
    try {
        logger.info(req.logAction, { REQUEST_BODY: req.body, PATH_PARAMS: req.params });
        const schema = Joi.object({
            name: Joi.string().required(),
        });

        let validFields = validateSchema(req.params, schema);

        if (validFields) {
            return next();
        };

    } catch (error) {
        logger.error(req.logAction, "Landing page details by name validation Error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        return utils.sendErrorResponse({ message: __(error) }, res);
    }
};

const subscribeUser = (req, res, next) => {
    req.logAction = {
        uuid: req.uuid,
        apiModule: "Landing page",
        apiHandler: "subscribe user by MailChimp"
    };
    try {
        logger.info(req.logAction, { REQUEST_BODY: req.body });
        const schema = Joi.object().keys({
            email: Joi.string().required().email(),
        });

        let validFields = validateSchema(req.body, schema);

        if (validFields) {
            return next();
        };

    } catch (error) {
        logger.error(req.logAction, "For Subscription of Landing page validation Error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        return utils.sendErrorResponse({ message: __(error) }, res);
    }
}

module.exports = {
    add,
    list,
    update,
    detail,
    remove,
    getPageByName,
    subscribeUser
};