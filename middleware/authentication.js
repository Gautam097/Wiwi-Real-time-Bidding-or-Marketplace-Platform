const { verifyToken } = require("../utils/globals");
const userService = require("../modules/users/services/user");
const adminService = require("../modules/admin/services/admin");
const mongoose = require('mongoose');
const utils = require('../utils/globals');
const sellerSubscription = require('../modules/admin/services/sellerSubscription');

const authenticateBuyer = async (req, res, next) => {
    try {
        const authorizationHeader = req.get('Authorization');
        if (!authorizationHeader) {
            return utils.sendErrorResponse({ message: __("AUTHORIZATION_TOKEN_IS_REQUIRED") }, res);
        }
        const token = authorizationHeader.replace('Bearer ', '');
        const decodedToken = verifyToken(token);

        if (!decodedToken || !decodedToken.id) {
            return utils.sendErrorResponse({ message: __("INVALID_TOKEN") }, res);
        }

        const userConditions = {
            _id: new mongoose.Types.ObjectId(decodedToken.id),
            status: { $ne: "deleted" },
            authToken: token,
            role: "Buyer"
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
        if (user && user.status === "deleted") {
            return utils.sendErrorResponse({ message: __("ACCOUNT_DELETED") }, res);
        }
        req.buyer = user;
        req.token = token;

        next();
    }
    catch (error) {
        utils.sendErrorResponse({ message: __("INVALID_TOKEN") }, res);
    }
};

const authenticateSeller = async (req, res, next) => {
    try {
        const authorizationHeader = req.get('Authorization');
        if (!authorizationHeader) {
            return utils.sendErrorResponse({ message: __("AUTHORIZATION_TOKEN_IS_REQUIRED") }, res);
        }
        const token = authorizationHeader.replace('Bearer ', '');
        const decodedToken = verifyToken(token);


        if (!decodedToken || !decodedToken.id) {
            return utils.sendErrorResponse({ message: __("INVALID_TOKEN") }, res);
        }

        const userConditions = {
            _id: new mongoose.Types.ObjectId(decodedToken.id),
            status: { $ne: "deleted" },
            authToken: token,
            role: "Seller"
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
        if (user && user.status === "deleted") {
            return utils.sendErrorResponse({ message: __("ACCOUNT_DELETED") }, res);
        }

        // let activeSubscription = await sellerSubscription.findOne({
        //     sellerId: user._id,
        //     expiryAt: { $gte: new Date() },
        //     status: { $in: ["active", "cancelled"] }
        // });
        // if(!activeSubscription){
        //     return utils.sendSubscriptionExpiryResponse({ message: __("ACCOUNT_SUBSCRIPTION_EXPIRED") }, res);
        // }

        req.seller = user;
        req.token = token;

        next();
    }
    catch (error) {
        utils.sendErrorResponse({ message: __("INVALID_TOKEN") }, res);
    }
};

const authenticateSellerForPurchase = async (req, res, next) => {
    try {
        const authorizationHeader = req.get('Authorization');
        if (!authorizationHeader) {
            return utils.sendErrorResponse({ message: __("AUTHORIZATION_TOKEN_IS_REQUIRED") }, res);
        }
        const token = authorizationHeader.replace('Bearer ', '');
        const decodedToken = verifyToken(token);


        if (!decodedToken || !decodedToken.id) {
            return utils.sendErrorResponse({ message: __("INVALID_TOKEN") }, res);
        }

        const userConditions = {
            _id: new mongoose.Types.ObjectId(decodedToken.id),
            status: { $ne: "deleted" },
            authToken: token,
            role: "Seller"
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
        if (user && user.status === "deleted") {
            return utils.sendErrorResponse({ message: __("ACCOUNT_DELETED") }, res);
        }

        let activeSubscription = await sellerSubscription.findOne({
            sellerId: user._id,
            expiryAt: { $gte: new Date() },
            status: { $in: ["active", "cancelled"] }
        });
        if(activeSubscription){
            return utils.sendErrorResponse({ message: __("ACCOUNT_SUBSCRIPTION_ACTIVE") }, res);
        }

        req.seller = user;
        req.token = token;

        next();
    }
    catch (error) {
        utils.sendErrorResponse({ message: __("INVALID_TOKEN") }, res);
    }
};

const authenticateUser = async (req, res, next) => {
    try {
        const authorizationHeader = req.get('Authorization');
        if (!authorizationHeader) {
            return utils.sendErrorResponse({ message: __("AUTHORIZATION_TOKEN_IS_REQUIRED") }, res);
        }

        const token = authorizationHeader.replace('Bearer ', '');
        const decodedToken = verifyToken(token);

        if (!decodedToken || !decodedToken.id) {
            return utils.sendErrorResponse({ message: __("INVALID_TOKEN") }, res);
        }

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
        if (user.status === "deleted") {
            return utils.sendErrorResponse({ message: __("ACCOUNT_DELETED") }, res);
        }

        req.user = user;
        req.token = token;
        next();
    } catch (error) {
        console.error("Error in authenticateUser middleware:", error);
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

        if (!decodedToken || !decodedToken.id) {
            return utils.sendErrorResponse({ message: __("INVALID_TOKEN") }, res);
        }

        const adminConditions = {
            _id: new mongoose.Types.ObjectId(decodedToken.id),
            status: { $ne: "deleted" },
            authToken: token,
            role: 'Admin'
        };

        const admin = await adminService.findOne(adminConditions);
        if (!admin) {
            return utils.sendErrorResponse({ message: __("NOT_AUTHORIZED"), status_code: 401 }, res);
        }

        if (admin.status === "inactive") {
            return utils.sendErrorResponse({ message: __("ACCOUNT_INACTIVE") }, res);
        }
        if (admin.status === "blocked") {
            return utils.sendErrorResponse({ message: __("ACCOUNT_BLOCKED") }, res);
        }
        if (admin.status === "deleted") {
            return utils.sendErrorResponse({ message: __("ACCOUNT_DELETED") }, res);
        }

        req.admin = admin;
        req.token = token;
        next();
    } catch (error) {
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

        if (!decodedToken || !decodedToken.id) {
            return utils.sendErrorResponse({ message: __("INVALID_TOKEN") }, res);
        }

        const userConditions = {
            _id: new mongoose.Types.ObjectId(decodedToken.id),
            status: { $ne: "deleted" },
            authToken: token
        };

        const adminConditions = {
            _id: new mongoose.Types.ObjectId(decodedToken.id),
            status: { $ne: "deleted" },
            authToken: token,
            role: 'Admin'
        };

        let user = await userService.findOne(userConditions);
        let admin = await adminService.findOne(adminConditions);

        if (!admin && !user) {
            return utils.sendErrorResponse({ message: __("NOT_AUTHORIZED"), status_code: 401 }, res);
        }

        if (admin) {
            if (admin.status === "inactive") {
                return utils.sendErrorResponse({ message: __("ACCOUNT_INACTIVE") }, res);
            }
            if (admin.status === "blocked") {
                return utils.sendErrorResponse({ message: __("ACCOUNT_BLOCKED") }, res);
            }
            if (admin.status === "deleted") {
                return utils.sendErrorResponse({ message: __("ACCOUNT_DELETED") }, res);
            }
            req.admin = admin;
        }

        if (user) {
            if (user.status === "inactive") {
                return utils.sendErrorResponse({ message: __("ACCOUNT_INACTIVE") }, res);
            }
            if (user.status === "blocked") {
                return utils.sendErrorResponse({ message: __("ACCOUNT_BLOCKED") }, res);
            }
            if (user.status === "deleted") {
                return utils.sendErrorResponse({ message: __("ACCOUNT_DELETED") }, res);
            }
            if(user.role === "Seller"){
                req.seller = user;
            }
            else if(user.role === "Buyer"){
                req.buyer = user;
            }
            req.user = user;
        }

        req.token = token;

        next();
    } catch (error) {
        console.log("error", error);
        utils.sendErrorResponse({ message: __("INVALID_TOKEN") }, res);
    }
};

module.exports = { authenticateUser, authenticateAdmin, authenticate, authenticateBuyer, 
    authenticateSeller, authenticateSellerForPurchase };