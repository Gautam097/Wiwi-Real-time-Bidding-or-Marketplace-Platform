'use strict'
const utils = require('../../../utils/globals');
const service = require('../services/setting');
const logger = require('../../../config/logger');
const s3Service = require('../../../lib/s3');
const config = require('../../../config/config');
const upload = require('../../../lib/upload');
const imageUpload = upload.any();


// exports.uploadFile = async (req, res) => {
//     try {
//         imageUpload(req, res, async (err) => {
//             if (err) {
//                 console.log("our error is ================>>> ",err)
//                 return utils.sendErrorResponse({ message: __("IMAGE_UPLOAD_ERROR"), data: {} }, res);
               
//             }

//             const file = req.files[0];
//             if (!file) {
//                 return utils.sendErrorResponse({ message: __("IMAGE_IS_REQUIRED"), data: {} }, res);
//             }

//             const fileUrl = file.location;
//             const mimeType = file.mimetype;

//             const responseData = {
//                 url: fileUrl,
//                 mimeType: mimeType
//             };

//             return utils.sendSuccessResponse({ message: __("FILE_UPLOAD_SUCCESS"), data: responseData }, res);
//         });
//     } catch (error) {
//         logger.error(req.logAction, "Settings update error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
//         error.error_description = "Settings update controller";
//         utils.sendErrorResponse(error, res);
//     }
// };


exports.uploadFiles = async (req, res) => {
    try {
        imageUpload(req, res, async (err) => {
            if (err) {
                return utils.sendErrorResponse({ message: __("IMAGE_UPLOAD_ERROR"), data: {} }, res);
            }

            const files = req.files;
            if (!files || files.length === 0) {
                return utils.sendErrorResponse({ message: __("IMAGE_IS_REQUIRED"), data: {} }, res);
            }

            const uploadedFiles = files.map(file => ({
                url: file.location,
                mimeType: file.mimetype
            }));

            return utils.sendSuccessResponse({ message: __("FILE_UPLOAD_SUCCESS"), data: uploadedFiles }, res);
        });
    } catch (error) {
        logger.error(req.logAction, "Settings update error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Settings update controller";
        utils.sendErrorResponse(error, res);
    }
};

exports.updatePaymentSettings = async (req, res) => {
    try {
        const { Payment_Mode, Client_Id, Client_Secret } = req.body;

        let settings = await service.findOne();
        // console.log("setting is =================>>>>>>",settings);

        if (!settings) {
            // Initialize settings with default values from config if not found
            settings = {
                Payment_Settings: {
                    Payment_Settings: 'Sandbox',
                    Sandbox: {
                        Client_Id: config.PAYMENTCONFIG.SANDBOX.Client_Id,
                        Client_Secret: config.PAYMENTCONFIG.SANDBOX.Client_Secret
                    },
                    Live: {
                        Client_Id: config.PAYMENTCONFIG.LIVE.Client_Id,
                        Client_Secret: config.PAYMENTCONFIG.LIVE.Client_Secret
                    }
                }
            }

        }

        // Update payment settings based on payment_mode and provided keys
        if (Payment_Mode === 'Sandbox') {
            settings.Payment_Settings.Payment_Mode = 'Sandbox';
            settings.Payment_Settings.Sandbox.Client_Id = Client_Id || config.PAYMENTCONFIG.SANDBOX.Client_Id;
            settings.Payment_Settings.Sandbox.Client_Secret = Client_Secret || config.PAYMENTCONFIG.SANDBOX.Client_Secret;
        }
        else if (Payment_Mode === 'Live') {
            settings.Payment_Settings.Payment_Mode = 'Live';
            settings.Payment_Settings.Live.Client_Id = Client_Id || config.PAYMENTCONFIG.LIVE.Client_Id;
            settings.Payment_Settings.Live.Client_Secret = Client_Secret || config.PAYMENTCONFIG.LIVE.Client_Secret;
        }
        else {
            return res.status(400).json({ message: 'Invalid payment mode' });
        }

        // Save the updated settings

        const settingData = await service.createOne(settings);

        return utils.sendSuccessResponse({ message: __("PAYMENT_SETTING_UPDATED_SUCCESSFULLY"), data: settingData }, res);

    } catch (error) {
        logger.error(req.logAction, "Payment Settings update error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Payment Settings update controller";
        utils.sendErrorResponse(error, res);
    }
};

exports.updateAdminSettings = async (req, res) => {
    try {
        let data = req.body;

        let settings = await service.findOne();

        // console.log("setting _id is ============>>>>>>>>>>",settings._id);

        if (!settings) {
            return utils.sendErrorResponse({
                message: __("SETINGS_DOES_NOT_EXIST"),
                data: {}
            }, res);
        }

        const updatedAdminSettings = await service.findAndUpdate({ _id: settings._id }, { $set: data });

        return utils.sendSuccessResponse({ message: 'APP_SETTING_UPDATED_SUCCESSFULLY', data: updatedAdminSettings }, res);
    } catch (error) {
        logger.error(req.logAction, "App setting updation Error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        return utils.sendErrorResponse(error, res);
    }
};

exports.updateNotificationSettings = async (req, res) => {
    try {
        let data = req.body;
        let settings = await service.findOne({});

        // console.log("Setting Id of update Notification are ===============>>>>>", settings._id);

        if (!settings) {
            return utils.sendErrorResponse({ message: __("SETINGS_DOES_NOT_EXIST"), data: {} }, res);
        }

        const updatedNotifactionSettings = await service.findAndUpdate({ _id: settings._id }, { $set: data });

        return utils.sendSuccessResponse({ message: __("SETTINGS_UPDATE_SUCCESS"), data: updatedNotifactionSettings }, res);
    }
    catch (error) {
        logger.error(req.logAction, "Settings update error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Settings update controller";
        utils.sendErrorResponse(error, res);
    }
}

exports.updateSocialMediaSettings = async (req, res) => {
    try {
        let data = req.body;
        let settings = await service.findOne({});

        // console.log("our Social Media setting Id are =================>>>>", settings._id);
        if (!settings) {
            return utils.sendErrorResponse({ message: __("SETTINGS_DOES_NOT_EXIST"), data: {} }, res);
        }

        const updatedSocialSettings = await service.findAndUpdate({ _id: settings._id }, { $set: data });

        return utils.sendSuccessResponse({ message: __("SETTINGS_UPDATE_SUCCESS"), data: updatedSocialSettings }, res);
    }
    catch (error) {
        logger.error(req.logAction, "Social Media Setting update error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Settings update controller";
        utils.sendErrorResponse(error, res);
    }
}

exports.viewDetail = async (req, res) => {
    try {
        let settings = await service.findOne({});
        if (!settings) {
            return utils.sendErrorResponse({ message: __("SETTINGS_DOES_NOT_EXIST"), data: {} }, res);
        }
        return utils.sendSuccessResponse({ message: __("SETTINGS_DETAILS_SUCCESS"), data: settings }, res);
    }
    catch (error) {
        logger.error(req.logAction, "Setting details error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Setting details controller";
        utils.sendErrorResponse(error, res);
    }
}