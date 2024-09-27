'use strict'
const utils = require('../../../utils/globals');
const service = require('../services/order');
const logger = require('../../../config/logger');
const settingService = require('../../settings/services/setting');
const userService = require('../../users/services/user');
const productService = require('../../products/services/product');
const transactionService = require('../../transaction/services/transaction');
const { sendEmailBoth } = require('../../../lib/ses');
const { readFileSync } = require('fs');
const path = require('path');
const walletService = require('../../transaction/services/wallet');

exports.editStatusBySeller = async (req, res) => {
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

// exports.editStatusByBuyer = async (req, res) => {
//     try {
//         const data = req.body;
//         const orderExist = await service.findOne({ _id: req.params._id });

//         // console.log("our existed order is =============>>>> ", orderExist);

//         if (!orderExist) {
//             return utils.sendErrorResponse({ message: __("ORDER_DOES_NOT_EXIST"), data: {} }, res);
//         }

//         const transactionData = await transactionService.findOne({ orderId: orderExist._id });

//         const updateFields = { ...data };  // Copy all fields from request body

//         if (data.status === "delivered") {

//             updateFields.deliveredAt = new Date();

//             const sellerBalance = await userService.findOne({ _id: orderExist.seller });

//             let sellerEarning = sellerBalance.walletBalance + orderExist.amount;

//             const updatedSellerBalance = await userService.findAndUpdate({ _id: orderExist.seller }, { $set: { walletBalance: sellerEarning } });
//             console.log("seller Wallet balance updated successfully =====>>>", updatedSellerBalance);

//             // Here I have to create a wallet data for retrieve earning on the daily, weekly, monthly, year .
//             const walletData = await walletService.createOne({
//                 userId: orderExist.seller,
//                 order: orderExist._id,
//                 transactionId: transactionData.transactionId,
//                 amount: orderExist.amount,
//                 currency: orderExist.currency,
//                 currencySymbol: orderExist.currencySymbol,
//                 type: 'EARNING',
//                 prevBalance: sellerBalance.walletBalance,
//                 newBalance: sellerEarning,
//                 status: 'COMPLETED'
//             });

//             console.log("When buyer update status to delivered for order  wallet data created ====>>", walletData);
//         }

//         const updatedOrder = await service.findAndUpdate({ _id: orderExist._id }, { $set: updateFields });

//         return utils.sendSuccessResponse({ message: __("ORDER_STATUS_UPDATED_SUCCESS"), data: updatedOrder }, res);

//     } catch (error) {
//         logger.error(req.logAction, "Order Status Edit error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
//         error.error_description = "Order controller";
//         return utils.sendErrorResponse(error, res);
//     }
// };

exports.editStatusByBuyer = async (req, res) => {
    try {
        const data = req.body;

        // Fetch the order by ID
        const orderExist = await service.findOne({ _id: req.params._id });

        if (!orderExist) {
            return utils.sendErrorResponse({ message: __("ORDER_DOES_NOT_EXIST"), data: {} }, res);
        }

        // Fetch the related transaction
        const transactionData = await transactionService.findOne({ orderId: orderExist._id });

        // Prepare the update fields for the order
        const updateFields = {};
        if (data.status) updateFields.status = data.status;

        if (data.status === "delivered") {
            // Set deliveredAt field if the status is "delivered"
            updateFields.deliveredAt = new Date();

            // Fetch the seller's current wallet balance
            const sellerBalance = await userService.findOne({ _id: orderExist.seller });

            // Ensure floating-point precision
            const sellerEarning = parseFloat((sellerBalance.walletBalance + orderExist.amount).toFixed(2));

            // Update seller's wallet balance
            await userService.findAndUpdate(
                { _id: orderExist.seller },
                { $set: { walletBalance: sellerEarning } }
            );

            // Create wallet data entry for seller's earnings
            await walletService.createOne({
                userId: orderExist.seller,
                order: orderExist._id,
                transactionId: transactionData?.transactionId,
                amount: orderExist.amount,
                currency: orderExist.currency,
                currencySymbol: orderExist.currencySymbol,
                type: 'EARNING',
                prevBalance: sellerBalance.walletBalance,
                newBalance: sellerEarning,
                status: 'COMPLETED'
            });
        }

        // Update the order with the new fields (like status, deliveredAt, etc.)
        const updatedOrder = await service.findAndUpdate({ _id: orderExist._id }, { $set: updateFields });

        // Return a success response
        return utils.sendSuccessResponse({ message: __("ORDER_STATUS_UPDATED_SUCCESS"), data: updatedOrder }, res);

    } catch (error) {
        // Log the error with action, message, and stack trace
        logger.error(req.logAction, "Order Status Edit error", "ERROR: " + error.message, "STACK: " + error.stack);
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

exports.cancelOrders = async (req, res) => {
    try {
        let data = req.body;
        let order = await service.findOne({ _id: req.params._id });
        let adminEmail = await settingService.findOne();

        if (!order) {
            return utils.sendErrorResponse({ message: __("ORDER_DOES_NOT_EXIST"), data: {} }, res);
        }

        let transaction = await transactionService.findOne({ orderId: order._id });

        if (order.status === 'delivered') {
            return utils.sendErrorResponse({ message: __("YOUR_ORDER_ARE_DELIVERED_ALREADY"), data: {} }, res);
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

        const templatePath = path.join(__dirname, '../../../template', 'cancelOrder.html');
        const htmlTemplate = readFileSync(templatePath, 'utf-8');
        const placeholders = {
            name: req.buyer?.name,
            product_name: order?.product.title,
            order_id: order?.orderID,
            cancel_reason: data?.cancelReason || `Order could not be fulfilled due to unforeseen circumstances.`,
        };
        const htmlBody = utils.replacePlaceholders(htmlTemplate, placeholders);
        const subject = `Order Cancellation for Order ID ${order?.orderID}`;

        // Uncomment this block to send email to the Admin
        const emailSend = await sendEmailBoth(adminEmail?.App_Settings?.Admin_Email_Address, subject, null, htmlBody);

        // Uncomment this block to send email to the Buyer
        await sendEmailBoth(req.buyer?.email, subject, null, htmlBody);

        if (emailSend) {
            // I have to create charge for refund through stripe
            const walletRefund = await walletService.createOne({
                userId: req.buyer._id,
                order: order?._id,
                transactionId: transaction?.transactionId,
                amount: order?.amount,
                currency: order?.currency,
                currencySymbol: order?.currencySymbol,
                details: order?.details,
                type: 'REFUND',
                status: 'PENDING',
            });

            console.log("wallet created data ======>>>>", walletRefund);

            return utils.sendSuccessResponse({ message: __("ORDER_CANCELLED_SUCCESSFULLY"), data: {} }, res);
        } else {
            return utils.sendErrorResponse({ message: __("SOMETHING_WENT_WRONG_TRY_AGAIN"), data: {} }, res);
        }


    }
    catch (error) {
        logger.error(req.logAction, "Orders Cancel error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Orders controller";
        return utils.sendErrorResponse(error, res);
    }
}