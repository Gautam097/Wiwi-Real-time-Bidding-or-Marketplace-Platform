'use strict'
const utils = require('../../../utils/globals');
const service = require('../services/setting');
const logger = require('../../../config/logger');
const { PAYMENTCONFIG, SET_COMMISSION } = require('../../../config/config.js');
const upload = require('../../../lib/upload');
const imageUpload = upload.any();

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
        const { Payment_Mode, Secret_Key, Publishable_Key } = req.body;

        let settings = await service.findOne();
        // console.log("setting is =================>>>>>>",settings);

        if (!settings) {
            // Initialize settings with default values from config if not found
            settings = {
                Payment_Settings: {
                    Payment_Settings: 'Sandbox',
                    Sandbox: {
                        Secret_Key: PAYMENTCONFIG.SANDBOX.Stripe_Secret_Key,
                        Publishable_Key: PAYMENTCONFIG.SANDBOX.Stripe_Publishable_Key
                    },
                    Live: {
                        Secret_Key: PAYMENTCONFIG.LIVE.Stripe_Secret_Key,
                        Publishable_Key: PAYMENTCONFIG.LIVE.Stripe_Publishable_Key
                    }
                }
            }

        }

        // Update payment settings based on payment_mode and provided keys
        if (Payment_Mode === 'Sandbox') {
            settings.Payment_Settings.Payment_Mode = 'Sandbox';
            settings.Payment_Settings.Sandbox.Secret_Key = Secret_Key || PAYMENTCONFIG.SANDBOX.Stripe_Secret_Key;
            settings.Payment_Settings.Sandbox.Publishable_Key = Publishable_Key || PAYMENTCONFIG.SANDBOX.Stripe_Publishable_Key;
        }
        else if (Payment_Mode === 'Live') {
            settings.Payment_Settings.Payment_Mode = 'Live';
            settings.Payment_Settings.Live.Secret_Key = Secret_Key || PAYMENTCONFIG.LIVE.Stripe_Secret_Key;
            settings.Payment_Settings.Live.Publishable_Key = Publishable_Key || PAYMENTCONFIG.LIVE.Stripe_Publishable_Key;
        }
        else {
            return utils.sendErrorResponse({ message: __("INVALID_PAYMENT_MODE"), data: {} }, res);
        }

        // Save the updated settings

        const settingData = await service.createOne(settings);

        return utils.sendSuccessResponse({ message: __("PAYMENT_SETTING_UPDATED_SUCCESSFULLY"), data: settingData }, res);

    } catch (error) {
        logger.error(req.logAction, "Payment Settings update error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Payment Settings update controller";
        utils.sendErrorResponse(error, res);
    }
}

exports.updateAdminSettings = async (req, res) => {
    try {
        let data = req.body;

        let settings = await service.findOne();

        if (!settings) {
            return sendErrorResponse({
                message: __("SETINGS_DOES_NOT_EXIST"),
                data: {}
            }, res);
        }

        const updatedAdminSettings = await service.findAndUpdate({ _id: settings._id }, { $set: data });

        return utils.sendSuccessResponse({ message: 'APP_SETTING_UPDATED_SUCCESSFULLY', data: updatedAdminSettings }, res);
    } catch (error) {
        logger.error(req.logAction, "App setting updation Error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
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