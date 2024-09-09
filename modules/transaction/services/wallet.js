'use strict';
const walletModel = require('../../../models/walletTransactionModel');

module.exports = {
    findOne: async (data) => {
        return await walletModel.findOne(data);
    },
    findOneAndPopulate: async (data) => {
        return await walletModel.findOne(data);
    },
    find: async (data) => {
        return await walletModel.find(data);
    },
    createOne: async (data) => {
        return await walletModel.create(data);
    },   
    updateById: async (id, data) => {
        return await walletModel.findByIdAndUpdate(id, data, { new: true });
    },
    findAndUpdate: async (find, data) => {
        return await walletModel.findOneAndUpdate(find, data, { new: true });
    },
    getData: async (current_page, row_per_page, obj = {}) => {
        const documentToSkip = row_per_page * (((current_page > 0 && current_page) || 1) - 1);
        return await walletModel.find(obj)
            .sort({ createdAt: -1 })
            .skip(documentToSkip)
            .limit(row_per_page);
    },
    list: async (obj = {}) => {
        return await walletModel.find(obj);
    },
    countData: async (obj = {}) => {
        return await walletModel.countDocuments(obj);
    },
    aggregateList: async (obj, sortByField, sortOrder, pageNo, pageSize) => {
        return await walletModel.aggregate([
            { $match: obj },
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
                    from: 'orders',
                    localField: 'order',
                    foreignField: '_id',
                    as: 'order'
                }
            },
            { $unwind: { path: "$order", preserveNullAndEmptyArrays: true } },
            { $sort: { [sortByField]: parseInt(sortOrder) } },
            { $skip: (pageNo - 1) * pageSize },
            { $limit: parseInt(pageSize) }
        ]);
    }

};