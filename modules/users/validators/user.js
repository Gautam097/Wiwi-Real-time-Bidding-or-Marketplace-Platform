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
            email: Joi.string()
                .email()
                .required()
                .messages({
                    "string.email": "Invalid email format",
                    "string.empty": "Email is required",
                }),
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

        // Enhanced validation schema
        const schema = Joi.object({
            name: Joi.string()
                .min(2)
                .max(50)
                .required()
                .messages({
                    "string.empty": "Name is required",
                    "string.min": "Name must be at least 2 characters long",
                    "string.max": "Name cannot exceed 50 characters",
                }),
            email: Joi.string()
                .email()
                .required()
                .messages({
                    "string.email": "Invalid email format",
                    "string.empty": "Email is required",
                }),
            // password: Joi.string()
            //     .min(8)
            //     .max(20)
            //     .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/)
            //     .required()
            //     .messages({
            //         "string.empty": "Password is required",
            //         "string.min": "Password must be at least 8 characters long",
            //         "string.max": "Password cannot exceed 20 characters",
            //         "string.pattern.base": "Password must include uppercase, lowercase, number, and special character",
            //     }),
            // confirmPassword: Joi.any()
            //     .valid(Joi.ref('password'))
            //     .required()
            //     .messages({
            //         "any.only": "Passwords do not match",
            //     }),
            password: Joi.string().optional().custom(password),
            confirmPassword: Joi.string().optional().custom(password),
            profileImage: Joi.string().optional(),
            mobileNumber: Joi.string()
                .pattern(/^\d{10}$/)
                .required()
                .messages({
                    "string.pattern.base": "Mobile number must be a valid 10-digit number",
                    "string.empty": "Mobile number is required",
                }),
            role: Joi.string()
                .valid('Buyer', 'Seller', 'Admin', 'SubAdmin')
                .required(),
            userLocation: Joi.object({
                type: Joi.string()
                    .valid('Point')
                    .optional()
                    .default('Point'),
                coordinates: Joi.array()
                    .length(2)
                    .items(
                        Joi.number().min(-180).max(180).required(), // Longitude
                        Joi.number().min(-90).max(90).required() // Latitude
                    )
                    .required(),
            }).optional(),
            addressName: Joi.string().optional(),
            countryCode: Joi.string()
                .length(2)
                .pattern(/^[A-Z]{2}$/)
                .optional()
                .messages({
                    "string.pattern.base": "Country code must be a valid 2-letter ISO code",
                }),
            country: Joi.string().optional(),
            firebaseToken: Joi.string().optional(),
            userAddress: Joi.object({
                addressLine1: Joi.string().optional(),
                addressLine2: Joi.string().optional(),
                landmark: Joi.string().optional(),
                userLocation: Joi.object({
                    type: Joi.string()
                        .valid('Point')
                        .optional()
                        .default('Point'),
                    coordinates: Joi.array()
                        .length(2)
                        .items(
                            Joi.number().min(-180).max(180).required(), // Longitude
                            Joi.number().min(-90).max(90).required() // Latitude
                        )
                        .required(),
                }).optional(),
                setDefaultAddress: Joi.boolean().optional(),
                addressType: Joi.string()
                    .valid('home', 'office', 'other')
                    .optional(),
                remove: Joi.boolean().optional(),
            }).optional(),

            // Bank Accounts Validation
            bankAccount: Joi.object().keys({
                _id: Joi.string().optional(), // ID for updating/removing an account
                accountHolderName: Joi.string()
                    .min(2)
                    .max(100)
                    .optional()
                    .messages({
                        "string.min": "Account holder name must be at least 2 characters long",
                        "string.max": "Account holder name cannot exceed 100 characters",
                    }),
                accountNumber: Joi.string()
                    .pattern(/^\d+$/)
                    .optional()
                    .messages({
                        "string.pattern.base": "Account number must contain only numbers",
                    }),
                bankName: Joi.string()
                    .min(2)
                    .max(100)
                    .optional()
                    .messages({
                        "string.min": "Bank name must be at least 2 characters long",
                        "string.max": "Bank name cannot exceed 100 characters",
                    }),
                ifscCode: Joi.string()
                    .pattern(/^[A-Za-z]{4}\d{7}$/)
                    .optional()
                    .messages({
                        "string.pattern.base": "Invalid IFSC code format",
                    }),
                branchName: Joi.string()
                    .min(2)
                    .max(100)
                    .optional()
                    .messages({
                        "string.min": "Branch name must be at least 2 characters long",
                        "string.max": "Branch name cannot exceed 100 characters",
                    }),
                setDefaultBank: Joi.boolean().optional(), // Whether to set this as default
                accountType: Joi.string()
                    .valid('Savings', 'Current', 'Salary', 'Fixed')
                    .optional()
                    .messages({
                        "string.valid": "Account type must be one of ['Savings', 'Current', 'Salary', 'Fixed']",
                    }),
                remove: Joi.boolean().optional() // For removing an account
            }).optional(),

        });

        // Validate input against schema
        const validFields = validateSchema(req.body, schema);

        if (validFields) {
            return next();
        }
    } catch (error) {
        logger.error(
            req.logAction,
            "User register validation error",
            "ERROR" + ":" + error.message,
            "STACK" + ":" + error.stack
        );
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
        logger.info(req.logAction, { REQUEST_BODY: req.body });

        const schema = Joi.object().keys({
            // _id: Joi.string().required(),
            status: Joi.string().optional(),
            name: Joi.string()
                .min(2)
                .max(50)
                .optional()
                .messages({
                    "string.min": "Name must be at least 2 characters long",
                    "string.max": "Name cannot exceed 50 characters",
                }),
            email: Joi.string()
                .email()
                .optional()
                .messages({
                    "string.email": "Invalid email format",
                    "string.empty": "Email is required",
                }),
            profileImage: Joi.string().optional(),
            countryCode: Joi.string()
                .length(2)
                .pattern(/^[A-Z]{2}$/)
                .optional()
                .messages({
                    "string.pattern.base": "Country code must be a valid 2-letter ISO code",
                }),
            password: Joi.string().optional().custom(password),
            confirmPassword: Joi.string().optional().custom(password),
            role: Joi.string()
                .valid('Buyer', 'Seller', 'Admin', 'SubAdmin')
                .optional(),
            socketId: Joi.string().optional(),
            userLocation: Joi.object().keys({
                type: Joi.string().valid('Point').optional().default('Point'), // Geospatial type validation
                coordinates: Joi.array().length(2).items( // Coordinates must have exactly 2 values
                    Joi.number().min(-180).max(180).required(), // Longitude
                    Joi.number().min(-90).max(90).required()    // Latitude
                ).required()
            }).optional(),
            addressName: Joi.string().optional(),
            socketConnectedAt: Joi.date().optional(),
            socketStatus: Joi.string().optional(),
            firebaseToken: Joi.string().optional(),
            apnsToken: Joi.string().optional(),
            country: Joi.string().optional(),
            userAddress: Joi.object().keys({
                _id: Joi.string().optional(), // Include this if you want to allow updating existing addresses
                addressLine1: Joi.string().optional(),
                addressLine2: Joi.string().optional(),
                landmark: Joi.string().optional(),
                userLocation: Joi.object().keys({
                    type: Joi.string().valid('Point').optional().default('Point'), // Geospatial type validation
                    coordinates: Joi.array().length(2).items( // Coordinates must have exactly 2 values
                        Joi.number().min(-180).max(180).required(), // Longitude
                        Joi.number().min(-90).max(90).required()    // Latitude
                    ).required()
                }).optional(),
                setDefaultAddress: Joi.boolean().optional(),
                addressType: Joi.string().valid('home', 'office', 'other').optional(),
                remove: Joi.boolean().optional() // To handle address removal
            }).optional(),
            sellerSelectedCategories: Joi.array().items(Joi.string()).optional(), // Validate category IDs

            // Bank Accounts Validation
            bankAccount: Joi.object().keys({
                _id: Joi.string().optional(), // ID for updating/removing an account
                accountHolderName: Joi.string()
                    .min(2)
                    .max(100)
                    .optional()
                    .messages({
                        "string.min": "Account holder name must be at least 2 characters long",
                        "string.max": "Account holder name cannot exceed 100 characters",
                    }),
                accountNumber: Joi.string()
                    .pattern(/^\d+$/)
                    .optional()
                    .messages({
                        "string.pattern.base": "Account number must contain only numbers",
                    }),
                bankName: Joi.string()
                    .min(2)
                    .max(100)
                    .optional()
                    .messages({
                        "string.min": "Bank name must be at least 2 characters long",
                        "string.max": "Bank name cannot exceed 100 characters",
                    }),
                ifscCode: Joi.string()
                    .pattern(/^[A-Za-z]{4}\d{7}$/)
                    .optional()
                    .messages({
                        "string.pattern.base": "Invalid IFSC code format",
                    }),
                branchName: Joi.string()
                    .min(2)
                    .max(100)
                    .optional()
                    .messages({
                        "string.min": "Branch name must be at least 2 characters long",
                        "string.max": "Branch name cannot exceed 100 characters",
                    }),
                setDefaultBank: Joi.boolean().optional(), // Whether to set this as default
                accountType: Joi.string()
                    .valid('Savings', 'Current', 'Salary', 'Fixed')
                    .optional()
                    .messages({
                        "string.valid": "Account type must be one of ['Savings', 'Current', 'Salary', 'Fixed']",
                    }),
                remove: Joi.boolean().optional() // For removing an account
            }).optional()

        });

        // req.body._id = req.params._id;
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
            firebaseToken: Joi.string().optional(),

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