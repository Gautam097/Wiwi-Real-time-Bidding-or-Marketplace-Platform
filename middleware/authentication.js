const { verifyToken } = require("../utils/globals");
const userService = require("../modules/users/services/user");
const adminService = require("../modules/admin/services/admin");
const mongoose = require('mongoose');
const utils = require('../utils/globals');

const authenticateUser = async (req, res, next) => {
    try {
        const authorizationHeader = req.get('Authorization');
        if (!authorizationHeader) {
            return utils.sendErrorResponse({ message: __("AUTHORIZATION_TOKEN_IS_REQUIRED") }, res);
        }
        const token = authorizationHeader.replace('Bearer ', '');
        const decodedToken = verifyToken(token);
        const userConditions = {
            _id: new mongoose.Types.ObjectId(decodedToken.id),
            status: { $ne: "deleted" },
            authToken: token
        };
        const user = await userService.findOne(userConditions);
        if (!user) {
            return utils.sendErrorResponse({ message: __("NOT_AUTHORIZED"), status_code: 401 }, res);
        }
        if (user.status === "inactive") {
            return utils.sendErrorResponse({ message: __("ACCOUNT_INACTIVE") }, res);
        }
        if (user.status === "blocked") {
            return utils.sendErrorResponse({ message: __("ACCOUNT_BLOCKED") }, res);
        }
        if (user && user.status === "archived") {
            return utils.sendErrorResponse({ message: __("ACCOUNT_ARCHIVED") }, res);
        }
        req.user = user;
        req.token = token;

        next();
    }
    catch (error) {
        utils.sendErrorResponse({ message: __("INVALID_TOKEN") }, res);
    }
};

const authenticateAdmin = async (req, res, next) => {
    try {
        const authorizationHeader = req.get('Authorization');
        if (!authorizationHeader) {
            return utils.sendErrorResponse({ message: __("AUTHORIZATION_TOKEN_IS_REQUIRED") }, res);
        }
        const token = authorizationHeader.replace('Bearer ', '');
        const decodedToken = verifyToken(token);
        const userConditions = {
            _id: new mongoose.Types.ObjectId(decodedToken.id),
            status: { $ne: "deleted" },
            authToken: token
        }
        const user = await adminService.findOne(userConditions);
        if (!user) {
            return utils.sendErrorResponse({ message: __("NOT_AUTHORIZED"), status_code: 401 }, res);
        }
        if (user.status === "inactive") {
            return utils.sendErrorResponse({ message: __("ACCOUNT_INACTIVE") }, res);
        }
        if (user.status === "blocked") {
            return utils.sendErrorResponse({ message: __("ACCOUNT_BLOCKED") }, res);
        }
        if (user && user.status === "archived") {
            return utils.sendErrorResponse({ message: __("ACCOUNT_ARCHIVED") }, res);
        }
        req.admin = user;
        req.token = token;

        next();
    }
    catch (error) {
        console.log("error", error);
        utils.sendErrorResponse({ message: __("INVALID_TOKEN") }, res);
    }
};

const authenticate = async (req, res, next) => {
    try {
        const authorizationHeader = req.get('Authorization');
        if (!authorizationHeader) {
            return utils.sendErrorResponse({ message: __("AUTHORIZATION_TOKEN_IS_REQUIRED") }, res);
        }
        const token = authorizationHeader.replace('Bearer ', '');
        const decodedToken = verifyToken(token);

        const userConditions = {
            _id: new mongoose.Types.ObjectId(decodedToken.id),
            status: { $ne: "deleted" },
            authToken: token
        };

        let user = null;
        let admin = await adminService.findOne(userConditions);

        if (!admin) {
            user = await userService.findOne(userConditions);
            if (!user) {
                return utils.sendErrorResponse({ message: __("NOT_AUTHORIZED"), status_code: 401 }, res);
            }
            if (user && user.status === "inactive") {
                return utils.sendErrorResponse({ message: __("ACCOUNT_INACTIVE") }, res);
            }
            if (user && user.status === "blocked") {
                return utils.sendErrorResponse({ message: __("ACCOUNT_BLOCKED") }, res);
            }
            if (user && user.status === "archived") {
                return utils.sendErrorResponse({ message: __("ACCOUNT_ARCHIVED") }, res);
            }
            req.role = 'user';
        } else {
            if (admin && admin.status === "inactive") {
                return utils.sendErrorResponse({ message: __("ACCOUNT_INACTIVE") }, res);
            }
            if (admin && admin.status === "blocked") {
                return utils.sendErrorResponse({ message: __("ACCOUNT_BLOCKED") }, res);
            }
            if (user && user.status === "archived") {
                return utils.sendErrorResponse({ message: __("ACCOUNT_ARCHIVED") }, res);
            }
            req.role = 'admin';
        }

        req.admin = admin;
        req.user = user;
        req.token = token;
        next();
    } catch (error) {
        console.log("error", error);
        utils.sendErrorResponse({ message: __("INVALID_TOKEN") }, res);
    }
};

const authenticateForRole = async (req, res, next) => {
    try {
        const authorizationHeader = req.get('Authorization');
        if (!authorizationHeader) {
            return utils.sendErrorResponse({ message: __("AUTHORIZATION_TOKEN_IS_REQUIRED") }, res);
        }
        const token = authorizationHeader.replace('Bearer ', '');
        const decodedToken = verifyToken(token);

        const userConditions = {
            _id: new mongoose.Types.ObjectId(decodedToken.id),
            status: { $ne: "deleted" },
            authToken: token
        };

        const user = await userService.findOne(userConditions);

        if (!user) {
            return utils.sendErrorResponse({ message: __("NOT_AUTHORIZED"), status_code: 401 }, res);
        }
        if (user.status === "inactive") {
            return utils.sendErrorResponse({ message: __("ACCOUNT_INACTIVE") }, res);
        }
        if (user.status === "blocked") {
            return utils.sendErrorResponse({ message: __("ACCOUNT_BLOCKED") }, res);
        }
        if (user && user.status === "archived") {
            return utils.sendErrorResponse({ message: __("ACCOUNT_ARCHIVED") }, res);
        }

        req.user = user;
        req.role = user.role;
        req.token = token;
        next();
    } catch (error) {
        console.log("Error during authentication:", error);
        return utils.sendErrorResponse({ message: __("INVALID_TOKEN") }, res);
    }
};


module.exports = { authenticateUser, authenticateAdmin, authenticate, authenticateForRole };