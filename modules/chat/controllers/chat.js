'use strict'
const utils = require('../../../utils/globals');
const chatService = require('../services/chat');
const chatMessageService = require('../services/chatMessage');
const userService = require('../../users/services/user');
const logger = require('../../../config/logger');
const { Types } = require('mongoose');

exports.chatList = async (req, res) => {
    try {
        let data = req.body;

        let pageSize = parseInt(data.limit) || 10;
        let sortByField = data.orderBy || "createdAt";
        let sortOrder = parseInt(data.order) || -1;
        let pageNo = parseInt(data.pageNo) || 1;

        let obj = {};

        if (data.fieldName && data.fieldValue) {
            obj[data.fieldName] = { $regex: data.fieldValue || '', $options: 'i' };
        }

        if (data.search && data.search.trim()) {
            let searchQuery = data.search.trim();
            obj['$or'] = [
                { "product.title": { $regex: searchQuery, $options: 'i' } },
                { "seller.name": { $regex: searchQuery, $options: 'i' } },
                { "buyer.name": { $regex: searchQuery, $options: 'i' } },
            ];
        }

        if (req.seller) {
            obj.sellerId = req.seller._id
        }
        else if (req.buyer) {
            obj.buyerId = req.buyer._id
        }
        console.log("our query for object is ===>> 38", obj, null, 2);
        let count = await chatService.countData(obj);
        let responseList = await chatService.aggregateList(obj, sortByField, sortOrder, pageNo, pageSize);

        if (responseList.length === 0) {
            return utils.sendSuccessResponse({ message: __("CHAT_LIST_EMPTY"), data: [], count: 0 }, res);
        }
        return utils.sendSuccessResponse({ message: __("CHAT_LIST_SUCCESS"), data: responseList, count: count }, res);
    } catch (error) {
        logger.error(req.logAction, "Chat list error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Chat controller";
        return utils.sendErrorResponse(error, res);
    }
}

// exports.chatMessagesList = async (req, res) => {
//     try {
//         let data = req.body;

//         var pageSize = parseInt(data.limit) || 10;
//         var sortByField = data.orderBy || "createdAt";
//         var sortOrder = parseInt(data.order) || -1;
//         var pageNo = parseInt(data.pageNo) || 1;

//         let obj = {};

//         if (data.fieldName && data.fieldValue) {
//             obj[data.fieldName] = { $regex: data.fieldValue || '', $options: 'i' };
//         }

//         if (data.search) {
//             let searchQuery = data.search.trim();
//             obj['$or'] = [
//                 { "message": { $regex: searchQuery || '', $options: 'i' } },
//                 { "seller.name": { $regex: searchQuery || '', $options: 'i' } },
//                 { "buyer.name": { $regex: searchQuery || '', $options: 'i' } }
//             ];
//         }
//         if (data.chatId) {
//             obj.chatId = new Types.ObjectId(data.chatId);
//         }
//         if (data.buyerId) {
//             obj.buyerId = new Types.ObjectId(data.buyerId);
//         }
//         if (data.sellerId) {
//             obj.sellerId = new Types.ObjectId(data.sellerId);
//         }
//         if (data.productId) {
//             obj["chat.productId"] = new Types.ObjectId(data.productId);
//         }
//         let count = await chatMessageService.countData(obj);
//         let aggregateList = await chatMessageService.aggregateList(obj, sortByField, sortOrder, pageNo, pageSize);

//         if (aggregateList.length === 0) {
//             return utils.sendSuccessResponse({ message: __("CHAT_MESSAGES_LIST_EMPTY"), data: [], count: 0 }, res);
//         }

//         return utils.sendSuccessResponse({ message: __("CHAT_MESSAGES_LIST_SUCCESS"), data: aggregateList, count: count }, res);
//     } catch (error) {
//         logger.error(req.logAction, "Chat Message list error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
//         error.error_description = "Chat controller";
//         return utils.sendErrorResponse(error, res);
//     }
// }

exports.chatMessagesList = async (req, res) => {
    try {
        let data = req.body;

        var pageSize = parseInt(data.limit) || 10;
        var sortByField = data.orderBy || "createdAt";
        var sortOrder = parseInt(data.order) || -1;
        var pageNo = parseInt(data.pageNo) || 1;

        let obj = {};

        if (data.fieldName && data.fieldValue) {
            obj[data.fieldName] = { $regex: data.fieldValue || '', $options: 'i' };
        }

        if (data.search) {
            let searchQuery = data.search.trim();
            obj['$or'] = [
                { "message": { $regex: searchQuery || '', $options: 'i' } },
                { "seller.name": { $regex: searchQuery || '', $options: 'i' } },
                { "buyer.name": { $regex: searchQuery || '', $options: 'i' } }
            ];
        }

        if (data.buyerId) {
            obj.buyerId = new Types.ObjectId(data.buyerId);
        }
        if (data.sellerId) {
            obj.sellerId = new Types.ObjectId(data.sellerId);
        }
        if (data.productId) {
            obj["chat.productId"] = new Types.ObjectId(data.productId);
        }

        // Fetch the chat document dynamically
        const chatExist = await chatService.findOne({
            buyerId: data.buyerId,
            sellerId: data.sellerId,
            productId: data.productId
        });

        if (!chatExist) {
            return utils.sendErrorResponse({ message: __("CHAT_DOES_NOT_EXIST") }, res);
        }

        let count = await chatMessageService.countData(obj);
        let aggregateList = await chatMessageService.aggregateList(obj, sortByField, sortOrder, pageNo, pageSize);

        if (aggregateList.length === 0) {
            return utils.sendSuccessResponse({ message: __("CHAT_MESSAGES_LIST_EMPTY"), data: [], count: 0 }, res);
        } else {
            let user = await userService.findOneMiddle({ _id: req.user._id });
            let isBuyer = user.role === 'Buyer';

            // Determine the role and update respective unread count
            const updateField = isBuyer ? { buyerUnreadCount: 0 } : { sellerUnreadCount: 0 };

            const chatIdData = await chatService.findAndUpdate(
                { _id: chatExist._id },
                { $set: updateField }
            );

            console.log(`Updated unread count for ${isBuyer ? 'Buyer' : 'Seller'}`);
            console.log("update chat Id updated successfully =====>>>", chatIdData);
        }

        return utils.sendSuccessResponse({ message: __("CHAT_MESSAGES_LIST_SUCCESS"), data: aggregateList, count: count }, res);
    } catch (error) {
        logger.error(req.logAction, "Chat Message list error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Chat controller";
        return utils.sendErrorResponse(error, res);
    }
};