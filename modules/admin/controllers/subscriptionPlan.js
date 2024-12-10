'use strict'
const utils = require('../../../utils/globals.js');
const subscriptionService = require('../services/subscriptionPlan.js');
const logger = require('../../../config/logger.js');
const STRIPE = require('../../../lib/stripe.js');
const transactionService = require('../services/subscriptionTransaction.js');
const userService = require('../../users/services/user.js');
const sellerSubscriptioService = require('../services/sellerSubscription.js');
const mongoose = require('mongoose');
const Crypto = require('crypto');
const moment = require('moment');

exports.subscriptionBillingPortal = async (req, res) => {
    try {
        const seller = req.seller;
        // Check if the current plan exists and is active
        const currentPlan = await sellerSubscriptioService.findOne({ _id: seller.currentPlan });
        if (!currentPlan) {
            return utils.sendErrorResponse({ message: __("PLAN_NOT_FOUND"), data: {} }, res);
        }
        if (currentPlan.status !== "active") {
            return utils.sendErrorResponse({ message: __("PLAN_EXPIRED_OR_CANCELLED"), data: {} }, res);
        }

        // Upgrade the subscription
        const response = await STRIPE.getBillingPortal(currentPlan.stripeSubscriptionId);

        if (response) {
            return utils.sendSuccessResponse({ message: __("LINK_GENERATED_FOR_UPGRADE"), data: response }, res);
        }
        else {
            return utils.sendErrorResponse({ message: __("PLAN_UPGRADATION_ERROR") }, res);
        }

    }
    catch (error) {
        logger.error(req.logAction, "Subscription Upgrade using Billing Portal error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "SUBSCRIPTION_PLAN controller";
        return utils.sendErrorResponse(error, res);
    }
}

exports.add = async (req, res) => {
    try {
        let data = req.body;
        let alreadyExist = await subscriptionService.findOne({
            name: data.name,
            status: { $ne: 'deleted' }
        });
        if (alreadyExist) {
            return utils.sendErrorResponse({ message: __("SUBSCRIPTION_PLAN_ALREADY_EXIST"), data: {} }, res);
        }

        let result = await subscriptionService.createOne(data);
        return utils.sendSuccessResponse({ message: __("SUBSCRIPTION_PLAN_ADD_SUCCESS"), data: result }, res);
    }
    catch (error) {
        logger.error(req.logAction, "SUBSCRIPTION_PLAN Add error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "SUBSCRIPTION_PLAN controller";
        return utils.sendErrorResponse(error, res);
    }
}

exports.list = async (req, res) => {
    try {
        let data = req.body;

        var pageSize = data.limit || 10;
        var sortByField = data.orderBy || "createdAt";
        var sortOrder = data.order || -1;
        var pageNo = data.pageNo || 1;

        let obj = {};

        if (data.fieldName && data.fieldValue) {
            obj[data.fieldName] = { $regex: data.fieldValue || '', $options: 'i' };
        }

        if (data.search) {
            data.search = data.search.trim();
            obj['$or'] = [{
                name: { $regex: data.search || '', $options: 'i' }
            }];

        }
        if (data.status) {
            obj.status = data.status
        }
        else {
            obj.status = 'active'
        }

        let count = await subscriptionService.countData(obj);
        let aggregateList = await subscriptionService.aggregateList(obj, sortByField, sortOrder, pageNo, pageSize);
        if (aggregateList.length == 0) {
            return utils.sendSuccessResponse({ message: __("SUBSCRIPTION_PLAN_LIST_EMPTY"), data: [], count: 0 }, res);
        };
        return utils.sendSuccessResponse({ message: __("SUBSCRIPTION_PLAN_LIST_SUCCESS"), data: aggregateList, count: count }, res);
    }
    catch (error) {
        logger.error(req.logAction, "SUBSCRIPTION_PLAN list error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "SUBSCRIPTION_PLAN controller";
        return utils.sendErrorResponse(error, res);
    }
}

exports.update = async (req, res) => {
    try {
        let data = req.body;
        let planExist = await subscriptionService.findOne({ _id: req.params._id });
        if (!planExist) {
            return utils.sendErrorResponse({ message: __("SUBSCRIPTION_PLANS_DOES_NOT_EXIST"), data: {} }, res);
        }

        data.updatedAt = Date.now();

        let updatedPlan = await subscriptionService.findAndUpdate({ _id: planExist._id }, { $set: data });
        return utils.sendSuccessResponse({ message: __("SUBSCRIPTION_PLAN_UPDATE_SUCCESS"), data: updatedPlan }, res);
    }
    catch (error) {
        logger.error(req.logAction, "SUBSCRIPTION_PLAN update error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "SUBSCRIPTION_PLAN controller";
        return utils.sendErrorResponse(error, res);
    }
}

exports.detail = async (req, res) => {
    try {
        let plan = await subscriptionService.findOne({ "_id": req.params._id, status: { $ne: 'deleted' } });
        if (!plan) {
            return utils.sendErrorResponse({ message: __("SUBSCRIPTION_PLAN_NOT_EXIST") });
        }
        return utils.sendSuccessResponse({ message: __("SUBSCRIPTION_PLAN_DETAILS_SUCCESS"), data: plan }, res);
    }
    catch (error) {
        logger.error(req.logAction, "SUBSCRIPTION_PLAN detail error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "SUBSCRIPTION_PLAN controller";
        return utils.sendErrorResponse(error, res);
    }
}

exports.remove = async (req, res) => {
    try {
        let plan = await subscriptionService.findOne({ "_id": req.params._id, status: { $ne: 'deleted' } });
        if (!plan) {
            return utils.sendErrorResponse({ message: __("SUBSCRIPTION_PLAN_NOT_EXIST") });
        }

        let updatedPlan = await subscriptionService.findAndUpdate({
            "_id": req.params._id
        }, {
            status: "deleted"
        });
        return utils.sendSuccessResponse({ message: __("SUBSCRIPTION_PLAN_REMOVE_SUCCESS"), data: updatedPlan }, res);
    }
    catch (error) {
        logger.error(req.logAction, "SUBSCRIPTION_PLAN remove error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "SUBSCRIPTION_PLAN controller";
        return utils.sendErrorResponse(error, res);
    }
}

exports.generatePaymentLink = async (req, res) => {
    try {
        let plan = await subscriptionService.findOne({
            _id: req.body.subscriptionPlanId,
            status: {
                $ne: 'deleted'
            }
        });
        if (!plan) {
            return utils.sendErrorResponse({ message: __("SUBSCRIPTION_PLAN_NOT_EXIST") }, res);
        }

        let alreadyExist = await transactionService.findOne({
            userId: req.seller._id,
            status: "pending",
            subscriptionPlanId: plan._id
        });

        if (!alreadyExist) {
            let checkoutData = {
                successUrl: `https://wiwi-admin.suffescom.dev/buySubscription_successful`,
                returnUrl: `https://wiwi-admin.suffescom.dev/buySubscription_failed`,
                stripePriceId: plan.stripePriceId,
                email: req.seller?.email,
                userId: req.seller?._id,
                subscriptionPlanId: plan?._id,
                trialCount: plan.trialCount
            }

            // console.log("checkout data ----->", checkoutData);
            let session = await STRIPE.createSubscriptionCheckoutSession(checkoutData);
            // console.log("session ------->", session);
            if (session && session.id && session.object === "checkout.session") {
                let transactionData = {
                    transactionId: Crypto.randomUUID(),
                    amountPay: plan?.price,
                    currency: session?.currency,
                    userId: req.seller._id,
                    description: plan.description,
                    stripeSessionId: session?.id,
                    stripeSessionUrl: session?.url,
                    status: "pending",
                    subscriptionPlanId: plan._id,
                    transactionType: 'subscription',
                    stripeSubscriptionId: null,
                    startTime: new Date(moment().format('YYYY-MM-DD')),
                    endTime: plan.trialCount > 0
                        ? new Date(moment().add(plan.trialCount, 'days').format('YYYY-MM-DD'))
                        : new Date(moment().add(plan.dayCount, 'days').format('YYYY-MM-DD'))
                }
                console.log("transactionData =====>", transactionData);
                let transaction = await transactionService.createOne(transactionData);

                return utils.sendSuccessResponse({ message: __("SUBSCRIPTION_PLAN_PAY_LINK_SUCCESS"), data: transaction }, res);
            }
            else {
                return utils.sendErrorResponse({ message: __("SUBSCRIPTION_PLAN_BUY_FAIL") }, res);
            }
        }
        else {
            return utils.sendSuccessResponse({ message: __("SUBSCRIPTION_PLAN_PAY_LINK_SUCCESS"), data: alreadyExist }, res);
        }
    }
    catch (error) {
        logger.error(req.logAction, "SUBSCRIPTION PLAN BUY ERROR", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Subscription Plan controller";
        return utils.sendErrorResponse(error, res);
    }
}

exports.cancelSubscriptionPlan = async (req, res) => {
    try {
        let seller = req.seller;
        console.log("Seller in cancelSubscription Plan ====>>", seller);

        const currentPlan = await sellerSubscriptioService.findOne({
            subscriptionPlanId: new mongoose.Types.ObjectId(seller.currentPlan),
            sellerId: seller._id,
        });

        console.log("our current plan for Seller is ====>>>", currentPlan);
        if (!currentPlan) {
            return utils.sendErrorResponse({ message: __("PLAN_NOT_FOUND"), data: {} }, res);
        }
        else if (currentPlan && currentPlan.status !== "active") {
            return utils.sendErrorResponse({ message: __("PLAN_EXPIRED_OR_CANCELLED"), data: {} }, res);
        }
        else {
            let response = await STRIPE.cancelSubscription(currentPlan.stripeSubscriptionId);
            if (response && response.id) {
                let result = await sellerSubscriptioService.findAndUpdate({
                    _id: currentPlan._id
                }, {
                    $set: {
                        status: "cancelled",
                        cancelledAt: new Date()
                    }
                });
                return utils.sendSuccessResponse({ message: __("SUBSCRIPTION_PLAN_CANCELLED_SUCCESSFULLY"), data: result }, res);
            }
            else {
                return utils.sendErrorResponse({ message: __("SUBSCRIPTION_PLAN_CANCELLATION_FAILED"), data: {} }, res);
            }
        }
    }
    catch (error) {
        console.log("error in cancel Subscription =====>>>>", error);
        logger.error(req.logAction, "Cancellation of Seller Subscription", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Subscription Plan controller";
        return utils.sendErrorResponse(error, res);
    }
}

exports.upgradeSubscriptionPlan = async (req, res) => {
    try {
        const data = req.body;
        const seller = req.seller;

        // Check if the current plan exists and is active
        const currentPlan = await sellerSubscriptioService.findOne({ _id: seller.currentPlan });
        if (!currentPlan) {
            return utils.sendErrorResponse({ message: __("PLAN_NOT_FOUND"), data: {} }, res);
        }
        if (currentPlan.status !== "active") {
            return utils.sendErrorResponse({ message: __("PLAN_EXPIRED_OR_CANCELLED"), data: {} }, res);
        }
        if (currentPlan.subscriptionPlanId.toString() === data.subscriptionPlanId.toString()) {
            return utils.sendErrorResponse({ message: __("ALREADY_SAME_PLAN_ACTIVE"), data: {} }, res);
        }

        // Check the new subscription plan
        const subscriptionPlan = await subscriptionService.findOne({
            _id: data.subscriptionPlanId,
        });
        if (!subscriptionPlan) {
            return utils.sendErrorResponse({ message: __("PLAN_NOT_FOUND"), data: {} }, res);
        }

        // Upgrade the subscription
        const response = await STRIPE.upgradeSubscription(
            currentPlan.stripeSubscriptionId,
            subscriptionPlan?.stripeProductId,
            subscriptionPlan?.stripePriceId
        );

        if (response && response.id) {
            // Update the seller's subscription plan in your database
            const result = await sellerSubscriptioService.findAndUpdate(
                { _id: currentPlan._id },
                {
                    $set: {
                        subscriptionPlanId: subscriptionPlan._id,
                        stripeSubscriptionId: response.id,
                    },
                }
            );

            return utils.sendSuccessResponse(
                { message: __("SUBSCRIPTION_PLAN_UPGRADED_SUCCESSFULLY"), data: result },
                res
            );
        }

        return utils.sendErrorResponse(
            { message: __("SUBSCRIPTION_PLAN_UPGRADATION_FAILED"), data: {} },
            res
        );
    } catch (error) {
        logger.error(
            req.logAction,
            "Upgrade Subscription Plan Error",
            "ERROR" + ":" + error.message,
            "STACK" + ":" + error.stack
        );
        error.error_description = "Subscription Plan controller";
        return utils.sendErrorResponse(error, res);
    }
};