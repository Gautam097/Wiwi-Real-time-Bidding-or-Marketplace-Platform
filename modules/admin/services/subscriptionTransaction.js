'use strict';
const transactionModel = require('../../../models/transactionModel');

module.exports = {
    findOne: async (data) => {
        return await transactionModel.findOne(data);
    },
    find: async (data) => {
        return await transactionModel.find(data);
    },
    createOne: async (data) => {
        return await transactionModel.create(data);
    },
    updateById: async (id, data) => {
        return await transactionModel.findByIdAndUpdate(id, data, { new: true });
    },
    findAndCreate: async (find, data) => {
        return await transactionModel.findOneAndUpdate(find, data, { new: true, upsert: true });
    },
    findAndUpdate: async (find, data) => {
        return await transactionModel.findOneAndUpdate(find, data, { new: true });
    },
    getData: async (current_page, row_per_page, obj = {}) => {
        const documentToSkip = row_per_page * (((current_page > 0 && current_page) || 1) - 1);
        return await transactionModel.find(obj)
            .sort({ createdAt: -1 })
            .skip(documentToSkip)
            .limit(row_per_page);
    },
    list: async (obj = {}) => {
        return await transactionModel.find(obj);
    },
    countData: async (obj = {}) => {
        return await transactionModel.countDocuments(obj);
    },
    aggregateList: async (obj, sortByField, sortOrder, pageNo, pageSize) => {
        return await transactionModel.aggregate([
            { $match: obj },
            { $sort: { [sortByField]: parseInt(sortOrder) } },
            { $skip: (pageNo - 1) * pageSize },
            { $limit: parseInt(pageSize) }
        ]);
    }
};