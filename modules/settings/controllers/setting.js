'use strict'
const utils = require('../../../utils/globals');
const service = require('../services/setting');
const logger = require('../../../config/logger');
const s3Service = require('../../../lib/s3');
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
