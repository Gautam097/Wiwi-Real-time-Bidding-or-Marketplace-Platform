'use strict'
const utils = require('../../../utils/globals.js');
const subscriptionService = require('../services/subscriptionPlan.js');
const logger = require('../../../config/logger.js');
const Stripe = require('../../../lib/stripe.js');
const transactionService = require('../services/subscriptionTransaction.js');
const crypto = require('crypto');
const moment = require('moment');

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
        logger.error(req.logAction, "SUBSCRIPTION_PLAN add error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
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
        // let alreadySubscribed = await _subFindOne({ 
        //     headCoachId: req.headCoach._id,
        //     expiryAt: { $gte: new Date() },
        //     status: { $in: ["active", "cancelled"] }
        // });
        // if(alreadySubscribed){
        //     return sendErrorResponse({ message: __("SUBSCRIPTION_PLAN_ALREADY_ACTIVE") }, res);
        // }
        let alreadyExist = await transactionService.findOne({
            headCoachId: req.headCoach._id,
            status: "pending",
            subscriptionPlanId: plan._id
        });
        if (!alreadyExist) {
            let checkoutData = {
                successUrl: `${env.COACH_PANEL_LINK}/thankyou-page?token=${req.headCoach?.authToken}&paymentStatus=success`,
                returnUrl: `${env.COACH_PANEL_LINK}?token=${req.headCoach?.authToken}&paymentStatus=failed`,
                stripePriceId: plan.stripePriceId,
                email: req.headCoach?.email,
                headCoachId: req.headCoach?._id,
                subscriptionPlanId: plan?._id,
                trialCount: plan.trialCount
            }
            console.log("checkout data ----->", checkoutData);
            let session = await Stripe.createSubscriptionCheckoutSession(checkoutData);
            console.log("session ------->", session);
            if (session && session.id && session.object === "checkout.session") {
                let transactionData = {
                    transactionId: crypto.randomUUID(),
                    amount: session?.amount_total / 100,
                    currency: session?.currency,
                    headCoachId: req.headCoach._id,
                    stripeSessionId: session?.id,
                    stripeSessionUrl: session?.url,
                    status: "pending",
                    subscriptionPlanId: plan._id,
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
        logger.error(req.logAction, "SUBSCRIPTION PLAN buy error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "SUBSCRIPTION Plan controller";
        return utils.sendErrorResponse(error, res);
    }
}

exports.cancelSubscriptionPlan = async (req, res) => {
    try {
        let headCoach = req.headCoach;
        let currentPlan = await _subFindOne({ _id: headCoach.currentPlan });
        if (!currentPlan) {
            return utils.sendErrorResponse({ message: __("PLAN_NOT_FOUND"), data: {} }, res);
        }
        else if (currentPlan && currentPlan.status !== "active") {
            return utils.sendErrorResponse({ message: __("PLAN_EXPIRED_OR_CANCELLED"), data: {} }, res);
        }
        else {
            let response = await cancelSubscription(currentPlan.stripeSubscriptionId);
            if (response && response.id) {
                let result = await _subFindAndUpdate({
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
                return utils.sendErrorResponse({ message: __("PLAN_CANCELLATION_FAILED"), data: {} }, res);
            }
        }
    }
    catch (error) {
        logger.error(req.logAction, "Head Coach cancel subscription changes", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Coach controller";
        return utils.sendErrorResponse(error, res);
    }
}

exports.upgradeSubscriptionPlan = async (req, res) => {
    try {
        let data = req.body;
        let headCoach = req.headCoach;
        let currentPlan = await _subFindOne({ _id: headCoach.currentPlan });
        if (!currentPlan) {
            return utils.sendErrorResponse({ message: __("PLAN_NOT_FOUND"), data: {} }, res);
        }
        else if (currentPlan && currentPlan.status !== "active") {
            return utils.sendErrorResponse({ message: __("PLAN_EXPIRED_OR_CANCELLED"), data: {} }, res);
        }
        else {
            if (currentPlan.subscriptionPlanId.toString() == data.subscriptionPlanId.toString()) {
                return utils.sendErrorResponse({ message: __("ALREADY_SAME_PLAN_ACTIVE"), data: {} }, res);
            }

            let subscriptionPlan = await __findOne({
                _id: data.subscriptionPlanId
            });
            if (!subscriptionPlan) {
                return utils.sendErrorResponse({ message: __("PLAN_NOT_FOUND"), data: {} }, res);
            }

            let response = await upgradeSubscription(currentPlan.stripeSubscriptionId,
                subscriptionPlan?.stripeProductId,
                subscriptionPlan?.stripePriceId);
            if (response && response.id) {
                let result = await _subFindAndUpdate({
                    _id: currentPlan._id
                }, {
                    $set: {
                        subscriptionPlanId: subscriptionPlan._id,
                        stripeSubscriptionId: response.id
                    }
                });
                return utils.sendSuccessResponse({ message: __("SUBSCRIPTION_PLAN_UPGRADED_SUCCESSFULLY"), data: result }, res);
            }
            else {
                return utils.sendErrorResponse({ message: __("PLAN_UPGRADATION_FAILED"), data: {} }, res);
            }
        }
    }
    catch (error) {
        logger.error(req.logAction, "Head Coach upgrade subscription changes", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Coach controller";
        return utils.sendErrorResponse(error, res);
    }
}