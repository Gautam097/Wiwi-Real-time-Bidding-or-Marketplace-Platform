'use strict'
const utils = require('../../../utils/globals');
const service = require('../services/order');
const logger = require('../../../config/logger');
const settingService = require('../../settings/services/setting');
const userService = require('../../users/services/user');
const productService = require('../../products/services/product');

exports.edit = async (req, res) => {
    try {
        const data = req.body;
        const orderExist = await service.findOne({ _id: req.params._id });

        console.log("our existed order is ", orderExist);

        if (!orderExist) {
            return utils.sendErrorResponse({ message: __("ORDER_DOES_NOT_EXIST"), data: {} }, res);
        }

        const updateFields = { ...data };  // Copy all fields from request body

        if (data.status) {
            if (data.status === "confirmed") {
                updateFields.confirmedAt = new Date();
            } else if (data.status === "packed") {
                updateFields.packedAt = new Date();
            } else if (data.status === "shipped") {
                updateFields.shippedAt = new Date();
            }
        }

        const updatedOrder = await service.findAndUpdate({ _id: orderExist._id }, { $set: updateFields });

        return utils.sendSuccessResponse({ message: __("ORDER_STATUS_UPDATED_SUCCESS"), data: updatedOrder }, res);

    } catch (error) {
        logger.error(req.logAction, "Order Status Edit error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Order controller";
        return utils.sendErrorResponse(error, res);
    }
};

exports.editStatusByBuyer = async (req, res) => {
    try {
        const data = req.body;
        const orderExist = await service.findOne({ _id: req.params._id });

        // console.log("our existed order is =============>>>> ", orderExist);

        if (!orderExist) {
            return utils.sendErrorResponse({ message: __("ORDER_DOES_NOT_EXIST"), data: {} }, res);
        }

        const updateFields = { ...data };  // Copy all fields from request body

        if (data.status) {
            if (data.status === "delivered") {
                updateFields.deliveredAt = new Date();

                let adminComm = await settingService.findOne();
                let commissionRate = adminComm.App_Settings.Admin_Commission;

                // Here I am Calculating the commission amount
                let commissionAmount = (orderExist.amount * commissionRate) / 100;
                // console.log("our commission Amount for admin is ==========>>",commissionAmount);

                let sellerEarnings = orderExist.amount - commissionAmount;

                let commissionCreated = await adminEarningService.createOne({
                    buyer: orderExist.buyer,
                    seller: orderExist.seller,
                    order: orderExist._id,
                    amount: commissionAmount,
                    currency: orderExist.currency,
                    currencySymbol: orderExist.currencySymbol
                });

                // console.log("our admin commission created ===========>>>", commissionCreated);
                // console.log("our seller Earning are =================>>>>", sellerEarnings);

                const sellerBalance = await userService.findOne({ _id: orderExist.seller });

                // console.log("our seller are =========>>>", sellerBalance);

                let totalEarnOfSeller = sellerBalance.walletBalance + sellerEarnings;

                const updatedSellerBalance = await userService.findAndUpdate({ _id: orderExist.seller }, { $set: { walletBalance: totalEarnOfSeller } });

                // console.log("updated Seller balnced successfully ==========>>>",updatedSellerBalance);

            }
        }

        const updatedOrder = await service.findAndUpdate({ _id: orderExist._id }, { $set: updateFields });

        return utils.sendSuccessResponse({ message: __("ORDER_STATUS_UPDATED_SUCCESS"), data: updatedOrder }, res);

    } catch (error) {
        logger.error(req.logAction, "Order Status Edit error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Order controller";
        return utils.sendErrorResponse(error, res);
    }
};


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
            obj['$or'] = [
                { 'buyer.name': { $regex: data.search || '', $options: 'i' } },
                { 'seller.name': { $regex: data.search || '', $options: 'i' } },
                { 'orderID': { $regex: data.search || '', $options: 'i' } }
            ];
        }

        if (data.status) {
            obj.status = data.status;
        }

        let count = await service.countData(obj);
        let aggregateList = await service.aggregateList(obj, sortByField, sortOrder, pageNo, pageSize);

        if (aggregateList.length == 0) {
            return utils.sendSuccessResponse({ message: __("ORDER_LIST_EMPTY"), data: [], count: 0 }, res);
        }
        return utils.sendSuccessResponse({ message: __("ORDER_LIST_SUCCESS"), data: aggregateList, count: count }, res);
    } catch (error) {
        logger.error(req.logAction, "Order list error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Order controller";
        return utils.sendErrorResponse(error, res);
    }
};

exports.detail = async (req, res) => {
    try {
        let order = await service.findOneWithDetails({ _id: req.params._id });

        if (!order) {
            return utils.sendErrorResponse({ message: __("ORDER_DOES_NOT_EXIST"), data: {} }, res);
        }

        return utils.sendSuccessResponse({ message: __("ORDER_DETAILS_SUCCESS"), data: order }, res);
    }
    catch (error) {
        logger.error(req.logAction, "Orders detail error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Orders controller";
        return utils.sendErrorResponse(error, res);
    }
}

// the question is if buyer cancel the order then how can we return payment of buyer
exports.cancelOrders = async (req, res) => {
    try {
        let order = await service.findOne({ _id: req.params._id });

        if (!order) {
            return utils.sendErrorResponse({ message: __("ORDER_DOES_NOT_EXIST"), data: {} }, res);
        }

        await service.findAndUpdate({ _id: order._id }, {
            $set: {
                status: 'cancelled',
                cancelledAt: new Date(),
            }
        });

        await productService.findAndUpdate({ _id: order?.product }, {
            $set: {
                productAvailable: true,
            }
        })

    }
    catch (error) {
        logger.error(req.logAction, "Orders Cancel error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Orders controller";
        return utils.sendErrorResponse(error, res);
    }
}