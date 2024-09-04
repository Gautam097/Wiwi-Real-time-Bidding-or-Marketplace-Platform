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
            BidWithoutSubscription: Joi.object({
                BidCount: Joi.number().allow(null).optional().default(null),
            }),
            App_Settings: Joi.object({
                Admin_Country: Joi.string().allow(null).default(null),
                Admin_Currency_Code: Joi.string().allow(null).default(null),
                Copy_Right_Mail: Joi.string().allow(null).default(null),
                Admin_Currency: Joi.string().allow(null).default(null),
                Admin_TimeZone: Joi.string().allow(null).default(null),
                Display_Date_Timezone: Joi.string().allow(null).default(null),
                Admin_Phone_Number: Joi.string().allow(null).default(null),
                Admin_Secondary_Phone_Number: Joi.string().allow(null).default(null),
                Admin_Email_Address: Joi.string().allow(null).default(null),
                Contact_Email: Joi.string().allow(null).default(null),
                Display_Currency: Joi.string().allow(null, "").default("USD"),
                Display_Currency_Code: Joi.string().allow(null, "").default("$"),
            }).optional(),
            Notification_Settings: Joi.object({
                SMS_Notification: Joi.boolean().optional(),
                Email_Notification: Joi.boolean().optional(),
            }).optional(),
            MailChimpKeys: Joi.object({
                ApiKey: Joi.string().allow(null, "").optional(),
                Server: Joi.string().allow(null, "").optional(),
                List_Id: Joi.string().allow(null, "").optional(),
            }).optional(),
            Social_Settings: Joi.object({
                Facebook_Follow: Joi.string().allow(null),
                Instagram_Follow: Joi.string().allow(null),
                Twitter_Follow: Joi.string().allow(null),
                Linkedin_Follow: Joi.string().allow(null),
            }).optional(),
            Payment_Mode: Joi.string().valid('Sandbox', 'Live').default('Sandbox'),
            Secret_Key: Joi.string().allow(null).optional(),
            Publishable_Key: Joi.string().allow(null).optional(),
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
