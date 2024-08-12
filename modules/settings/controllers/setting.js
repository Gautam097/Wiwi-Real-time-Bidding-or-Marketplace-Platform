'use strict'
const utils = require('../../../utils/globals');
const service = require('../services/setting');
const logger = require('../../../config/logger');
const s3Service = require('../../../lib/s3');
const config = require('../../../config/config');
const upload = require('../../../lib/upload');
const imageUpload = upload.any();

exports.uploadFiles = async (req, res) => {
    try {
        console.log("starting in uploading files ************")
        imageUpload(req, res, async (err) => {
            if (err) {
                return utils.sendErrorResponse({ message: __("IMAGE_UPLOAD_ERROR"), data: {} }, res);
            }

            const files = req.files;
            if (!files || files.length === 0) {
                return utils.sendErrorResponse({ message: __("IMAGE_IS_REQUIRED"), data: {} }, res);
            }

            console.log("our files is ==============>>>", files);

            const uploadedFiles = files.map(file => ({
                url: file.location,
                mimeType: file.mimetype
            }));

            console.log("our uploaded files are =====================>>>>>", uploadedFiles)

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
        const { Payment_Mode, Sandbox, Live } = req.body;
        let settings = {
            Payment_Mode: Payment_Mode || 'Sandbox',
            Sandbox: Sandbox || {
                Client_Id: config.PAYMENTCONFIG.SANDBOX.Client_Id,
                Client_Secret: config.PAYMENTCONFIG.SANDBOX.Client_Secret
            },
            Live: Live || {
                Client_Id: config.PAYMENTCONFIG.LIVE.Client_Id,
                Client_Secret: config.PAYMENTCONFIG.LIVE.Client_Secret
            }
        }
        const settingData = await service.findAndUpdate({}, { Payment_Settings: settings });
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
        let settings = {
            "Contact_Email": data.Contact_Email,
            "Contact_Phone_Number": data.Contact_Phone_Number,
            "Display_Currency": data.Display_Currency,
            "Display_Currency_Code": data.Display_Currency_Code,
            "Display_Date_Timezone": data.Display_Date_Timezone,
            "Display_Country": data.Display_Country,
            "Admin_Commission": data.Admin_Commission
        }
        const settingData = await service.findAndUpdate({}, { App_Settings: settings });
        return utils.sendSuccessResponse({ message: 'APP_SETTING_UPDATED_SUCCESSFULLY', data: settingData }, res);
    } 
    catch (error) {
        logger.error(req.logAction, "App setting updation Error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        return utils.sendErrorResponse(error, res);
    }
};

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