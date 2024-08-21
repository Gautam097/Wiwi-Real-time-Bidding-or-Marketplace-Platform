const Joi = require('joi');
const { password, objectId } = require('../../users/validators/custom.validation');
const { validateSchema } = require('../../../validators/validator');
const logger = require('../../../config/logger');
const utils = require('../../../utils/globals');

const login = (req, res, next) => {
    req.logAction = {
        uuid: req.uuid,
        apiModule: "user",
        apiHandler: "login"
    };
    try {
        logger.info(req.logAction, { REQUEST_BODY: req.body });
        const schema = Joi.object().keys({
            email: Joi.string().required().email(),
            password: Joi.string().required(),
            firebaseToken: Joi.string().optional(),
        });
        let validFields = validateSchema(req.body, schema);
        if (validFields) {
            return next();
        };
    }
    catch (error) {
        logger.error(req.logAction, "User login validation Error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        return utils.sendErrorResponse({ message: __(error) }, res);
    }
};

const register = (req, res, next) => {
    req.logAction = {
        uuid: req.uuid,
        apiModule: "user",
        apiHandler: "register"
    };
    try {
        logger.info(req.logAction, { REQUEST_BODY: req.body });
        const schema = Joi.object().keys({
            name: Joi.string().required(),
            email: Joi.string().required().email(),
            password: Joi.string().optional().custom(password),
            confirmPassword: Joi.string().optional().custom(password),
            mobileNumber: Joi.string().required(),
            role: Joi.string().optional(),
            countryCode: Joi.string().optional(),
            firebaseToken: Joi.string().optional(),
        });
        let validFields = validateSchema(req.body, schema);
        if (validFields) {
            return next();
        };
    }
    catch (error) {
        logger.error(req.logAction, "User register validation error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        return utils.sendErrorResponse({ message: __(error) }, res);
    }
};

const list = (req, res, next) => {
    req.logAction = {
        uuid: req.uuid,
        apiModule: "user",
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
            role: Joi.string().allow(null, '').optional(),
        });

        let validFields = validateSchema(req.body, schema);
        if (validFields) {
            return next();
        };
    }
    catch (error) {
        logger.error(req.logAction, "User list get validation error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        return utils.sendErrorResponse({ message: __(error) }, res);
    }
};

const editData = (req, res, next) => {
    req.logAction = {
        uuid: req.uuid,
        apiModule: "user",
        apiHandler: "edit"
    };
    try {
        logger.info(req.logAction, { REQUEST_BODY: req.body, REQUEST_PARAMS: req.params });

        const schema = Joi.object().keys({
            status: Joi.string().optional(),
            name: Joi.string().optional(),
            email : Joi.string().optional(),
            mobileNumber: Joi.string().optional(),
            countryCode: Joi.string().optional(),
            password: Joi.string().optional().custom(password),
            confirmPassword: Joi.string().optional().custom(password),
            role: Joi.string().optional(),
            socketId: Joi.string().optional(),
            socketConnectedAt: Joi.date().optional(),
            socketStatus: Joi.string().optional(),
            firebaseToken: Joi.string().optional(),
            apnsToken: Joi.string().optional(),
            _id: Joi.string().required(),
            userAddress: Joi.object().keys({
                _id: Joi.string().optional(), // Include this if you want to allow updating existing addresses
                addressLine1: Joi.string().optional(),
                addressLine2: Joi.string().optional(),
                landmark: Joi.string().optional(),
                city: Joi.string().optional(),
                state: Joi.string().optional(),
                pincode: Joi.string().optional(),
                phoneNumber: Joi.string().optional(),
                setDefaultAddress : Joi.boolean().optional(),
                addressType: Joi.string().valid('Home', 'Work', 'Other').optional(),
                remove: Joi.boolean().optional() // To handle address removal
            }).optional(),
            bankAccount: Joi.object().keys({
                _id: Joi.string().optional(), // Include this if you want to allow updating existing bank accounts
                accountHolderName: Joi.string().optional(),
                accountNumber: Joi.string().optional(),
                bankName: Joi.string().optional(),
                ifscCode: Joi.string().optional(),
                branchName: Joi.string().optional(),
                setDefaultBank: Joi.boolean().optional(),
                accountType: Joi.string().valid('Savings', 'Current').optional(),
                remove: Joi.boolean().optional() // To handle bank account removal
            }).optional(),
            sellerSelectedCategories: Joi.array().items(Joi.string()).optional() // Validate category IDs
        });

        req.body._id = req.params._id;
        let validFields = validateSchema(req.body, schema);
        if (validFields) {
            return next();
        }
    } catch (error) {
        logger.error(req.logAction, "User edit validation Error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        return utils.sendErrorResponse({ message: __(error) }, res);
    }
};



const profile = (req, res, next) => {
    req.logAction = {
        uuid: req.uuid,
        apiModule: "user",
        apiHandler: "profile"
    };
    try {
        logger.info(req.logAction, { REQUEST_BODY: req.params });
        const schema = Joi.object().keys({
            _id: Joi.string().required(),
        });
        let validFields = validateSchema(req.params, schema);
        if (validFields) {
            return next();
        };
    }
    catch (error) {
        logger.error(req.logAction, "User profile validation error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        return utils.sendErrorResponse({ message: __(error) }, res);
    }
};

const sendVerificationCode = (req, res, next) => {
    req.logAction = {
        uuid: req.uuid,
        apiModule: "user",
        apiHandler: "forgot password"
    };
    try {
        logger.info(req.logAction, { REQUEST_BODY: req.body });
        const schema = Joi.object().keys({
            mobileNumber: Joi.string().required()
        });
        let validFields = validateSchema(req.body, schema);
        if (validFields) {
            return next();
        };
    }
    catch (error) {
        logger.error(req.logAction, "User forgot password validation error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        return utils.sendErrorResponse({ message: __(error) }, res);
    }
};

const changePassword = (req, res, next) => {
    req.logAction = {
        uuid: req.uuid,
        apiModule: "user",
        apiHandler: "change passsword"
    };
    try {
        logger.info(req.logAction, { REQUEST_BODY: req.body });
        const schema = Joi.object().keys({
            oldPassword: Joi.string().required().custom(password),
            newPassword: Joi.string().required().custom(password),
        });
        let validFields = validateSchema(req.body, schema);
        if (validFields) {
            return next();
        };
    }
    catch (error) {
        logger.error(req.logAction, "User change password validation error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        return utils.sendErrorResponse({ message: __(error) }, res);
    }
};

const resendCode = (req, res, next) => {
    req.logAction = {
        uuid: req.uuid,
        apiModule: "user",
        apiHandler: "resend otp"
    };
    try {
        logger.info(req.logAction, { REQUEST_BODY: req.body });
        const schema = Joi.object().keys({
            mobileNumber: Joi.string().required(),
        });
        let validFields = validateSchema(req.body, schema);
        if (validFields) {
            return next();
        };
    }
    catch (error) {
        logger.error(req.logAction, "User reset otp validation error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        return utils.sendErrorResponse({ message: __(error) }, res);
    }
};

const verifyCode = (req, res, next) => {
    req.logAction = {
        uuid: req.uuid,
        apiModule: "user",
        apiHandler: "verify otp"
    };
    try {
        logger.info(req.logAction, { REQUEST_BODY: req.body });
        const schema = Joi.object().keys({
            OTP: Joi.string().required(),
            mobileNumber: Joi.string().required(),
            firebaseToken : Joi.string().optional(),

        });
        let validFields = validateSchema(req.body, schema);
        if (validFields) {
            return next();
        };
    }
    catch (error) {
        logger.error(req.logAction, "User verify otp validation error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        return utils.sendErrorResponse({ message: __(error) }, res);
    }
};

const resetPassword = (req, res, next) => {
    req.logAction = {
        uuid: req.uuid,
        apiModule: "user",
        apiHandler: "reset Password"
    };
    try {
        logger.info(req.logAction, { REQUEST_BODY: req.body });
        const schema = Joi.object().keys({
            password: Joi.string().required().custom(password),
            confirmPassword: Joi.string().required(),
            email: Joi.string().email().required(),

        });
        let validFields = validateSchema(req.body, schema);
        if (validFields) {
            return next();
        };
    }
    catch (error) {
        logger.error(req.logAction, "User reset password validation error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        return utils.sendErrorResponse({ message: __(error) }, res);
    }
};

const deleteAccount = (req, res, next) => {
    req.logAction = {
        uuid: req.uuid,
        apiModule: "user",
        apiHandler: "delete account"
    };
    try {
        logger.info(req.logAction, { REQUEST_BODY: req.params });
        const schema = Joi.object().keys({
            _id: Joi.string().required()
        });
        let validFields = validateSchema(req.params, schema);
        if (validFields) {
            return next();
        };
    }
    catch (error) {
        logger.error(req.logAction, "User delete validation error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        return utils.sendErrorResponse({ message: __(error) }, res);
    }
};

module.exports = {
    login,
    register,
    list,
    editData,
    profile,
    sendVerificationCode,
    changePassword,
    resendCode,
    verifyCode,
    resetPassword,
    deleteAccount,
};