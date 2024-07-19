const Joi = require('joi');
const { validateSchema } = require('./../../../validators/validator');
const logger = require('../../../config/logger');
const utils = require('../../../utils/globals');

const updateSettings = (req, res, next) => {
    req.logAction = {
        uuid: req.uuid,
        apiModule: "settings",
        apiHandler: "Edit Settings"
    };

    try {
        logger.info(req.logAction, { REQUEST_BODY: req.body });

        const settingSchema = Joi.object({
            Contact_Email: Joi.string().optional(),
            Contact_Phone_Number: Joi.string().optional(),
            Display_Currency: Joi.string().optional(),
            Display_Currency_Code: Joi.string().optional(),
            Display_Date_Timezone: Joi.string().optional(),
            Display_Country: Joi.string().optional(),
            Admin_Commission: Joi.number().optional(),

            Payment_Mode: Joi.string().valid('Sandbox', 'Live').default('Sandbox').optional(),
            Sandbox: Joi.object().optional(),
            Live: Joi.object().optional(),
        });

        let validFields = validateSchema(req.body, settingSchema);

        if (validFields) {
            return next();
        }
    }
    catch (error) {
        logger.error(req.logAction, "Settings edit validation error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        return utils.sendErrorResponse({ message: error.message }, res);
    }
};

module.exports = {
    updateSettings
};