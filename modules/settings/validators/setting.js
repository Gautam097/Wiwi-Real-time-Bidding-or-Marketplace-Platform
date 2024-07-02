const Joi = require('joi');
const { validateSchema } = require('./../../../validators/validator');
const logger = require('../../../config/logger');
const utils = require('../../../utils/globals');

const updateSettings = (req, res, next) => {
    req.logAction = {
        uuid: req.uuid,
        apiModule: "setting",
        apiHandler: "update"
    };
    try {
        logger.info(req.logAction, { REQUEST_BODY: req.body });
        const schema = Joi.object().keys({
           
        });
        let validFields = validateSchema(req.body, schema);
        if (validFields) {
            return next();
        };
    } 
    catch (error) {
        logger.error(req.logAction, "Setting update validation error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        return utils.sendErrorResponse({ message: __(error) }, res);
    }
};

module.exports = {
    updateSettings
};