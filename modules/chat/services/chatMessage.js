'use strict';
const chatMessageModel = require('../../../models/chatMessageModel');

module.exports = {
    findOne: async (data) => {
        return await chatMessageModel.findOne(data)
            .populate({ path: "buyerId", select: "name email profileImage avgRating notificationUnreadCount status socketId socketStatus  firebaseToken mobileNumber countryCode" })
            .populate({ path: "sellerId", select: "name email profileImage avgRating notificationUnreadCount status socketId socketStatus  firebaseToken mobileNumber countryCode" });
    },
    findOneUnread: async (data) => {
        return await chatMessageModel.findOne(data);
    },
    find: async (data) => {
        return await chatMessageModel.find(data);
    },
    createOne: async (data) => {
        return await chatMessageModel.create(data);
    },
    updateById: async (id, data) => {
        return await chatMessageModel.findByIdAndUpdate(id, data, { new: true });
    },
    findAndUpdate: async (find, data) => {
        return await chatMessageModel.findOneAndUpdate(find, data, { new: true });
    },
    getData: async (current_page, row_per_page, obj = {}) => {
        const documentToSkip = row_per_page * (((current_page > 0 && current_page) || 1) - 1);
        return await chatMessageModel.find(obj)
            .sort({ createdAt: -1 })
            .skip(documentToSkip)
            .limit(row_per_page);
    },
    list: async (obj = {}) => {
        return await chatMessageModel.find(obj);
    },
    countData: async (obj = {}) => {
        return await chatMessageModel.countDocuments(obj);
    },
    updateMany: async (filter, update) => {
        return await chatMessageModel.updateMany(filter, update);
    },
    aggregateList: async (obj, sortByField, sortOrder, pageNo, pageSize) => {
        return await chatMessageModel.aggregate([
            {
                $lookup: {
                    from: 'chats',
                    localField: 'chatId',
                    foreignField: '_id',
                    as: 'chat'
                }
            },
            { $unwind: { path: "$chat", preserveNullAndEmptyArrays: true } },
            {
                $lookup: {
                    from: 'users',
                    localField: 'buyerId',
                    foreignField: '_id',
                    as: 'buyer'
                }
            },
            { $unwind: { path: "$buyer", preserveNullAndEmptyArrays: true } },
            {
                $lookup: {
                    from: 'users',
                    localField: 'sellerId',
                    foreignField: '_id',
                    as: 'seller'
                }
            },
            { $unwind: { path: "$seller", preserveNullAndEmptyArrays: true } },
            { $match: obj },
            { $sort: { [sortByField]: parseInt(sortOrder) } },
            { $skip: (pageNo - 1) * pageSize },
            { $limit: parseInt(pageSize) }
        ]);
    }
};