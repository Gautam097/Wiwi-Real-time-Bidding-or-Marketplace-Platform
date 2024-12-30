'use strict';
const notification = require('../../../models/notificationModel');

module.exports = {
    findOne: async (data) => {
        return await notification.findOne(data);
    },
    find: async (data) => {
        return await notification.find(data);
    },
    createOne: async (data) => {
        return await notification.create(data);
    },
    updateById: async (id, data) => {
        return await notification.findByIdAndUpdate(id, data, { new: true });
    },
    findAndUpdate: async (find, data) => {
        return await notification.findOneAndUpdate(find, data, { new: true });
    },
    getData: async (current_page, row_per_page, obj = {}) => {
        const documentToSkip = row_per_page * (((current_page > 0 && current_page) || 1) - 1);
        return await notification.find(obj)
            .sort({ createdAt: -1 })
            .skip(documentToSkip)
            .limit(row_per_page);
    },
    list: async (obj = {}) => {
        return await notification.find(obj);
    },
    remove: async (id) => {
        return await notification.findByIdAndDelete(id);
    },
    countData: async (obj = {}) => {
        return await notification.countDocuments(obj);
    },
    aggregateList: async (obj, sortByField, sortOrder, pageNo, pageSize) => {
        return await notification.aggregate([
            {
                $lookup: {
                    from: 'users',
                    localField: 'user',
                    foreignField: '_id',
                    as: 'user'
                }
            },
            { $unwind: { path: "$user", preserveNullAndEmptyArrays: true } },
            {
                $lookup: {
                    from: 'users',
                    localField: 'sender',
                    foreignField: '_id',
                    as: 'sender'
                }
            },
            { $unwind: { path: "$sender", preserveNullAndEmptyArrays: true } },
            {
                $lookup: {
                    from: 'products',
                    localField: 'product',
                    foreignField: '_id',
                    as: 'product'
                }
            },
            { $unwind: { path: "$product", preserveNullAndEmptyArrays: true } },
            {
                $lookup: {
                    from: 'orders',
                    localField: 'orderId',
                    foreignField: '_id',
                    as: 'order'
                }
            },
            { $unwind: { path: "$order", preserveNullAndEmptyArrays: true } },
            {
                $project: {
                    _id: 1,
                    title: 1,
                    message: 1,
                    read: 1,
                    type: 1,
                    createdAt: 1,
                    updatedAt: 1,
                    user: {
                        _id: 1,
                        name: 1,
                        email: 1,
                        status: 1,
                        role: 1,
                        firebaseToken: 1,
                        profileImage: 1,
                        avgRating: 1,
                        notificationUnreadCount: 1,
                        createdAt: 1,
                    },
                    sender: {
                        _id: 1,
                        name: 1,
                        email: 1,
                        status: 1,
                        role: 1,
                        firebaseToken: 1,
                        profileImage: 1,
                        avgRating: 1,
                        notificationUnreadCount: 1,
                        createdAt: 1,
                    },
                    product: {
                        _id: 1,
                        categoryId: 1,
                        buyer: 1,
                        title: 1,
                        description: 1,
                        currency: 1,
                        currencySymbol: 1,
                        quantity: 1,
                        images: 1,
                        productAvailable: 1,
                        startingBid: 1,
                        latestBid: 1,
                        createdAt: 1,
                    },
                    order: 1,
                }
            },
            { $match: obj },
            { $sort: { [sortByField]: parseInt(sortOrder) } },
            { $skip: (pageNo - 1) * pageSize },
            { $limit: parseInt(pageSize) },
        ]);
    }
};