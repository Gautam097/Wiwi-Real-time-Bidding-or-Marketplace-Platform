'use strict'
const bankAccountModel = require('../../../models/bankAccount');

module.exports = {
    findOne: async (data) => {
        return await bankAccountModel.findOne(data);
    },
    createOne: async (data) => {
        return await bankAccountModel.create(data);
    },
    updateById: async (id, data) => {
        return await bankAccountModel.findByIdAndUpdate(id, data, { new: true });
    },
    findAndUpdate: async (find, data) => {
        return await bankAccountModel.findOneAndUpdate(find, data, { new: true, upsert: true });
    },
    getData: async (current_page, row_per_page, obj = {}) => {
        const documentToSkip = row_per_page * (((current_page > 0 && current_page) || 1) - 1);
        return await bankAccountModel.find(obj)
            .sort({ createdAt: -1 })
            .skip(documentToSkip)
            .limit(row_per_page);
    },
    list: async (obj = {}) => {
        return await bankAccountModel.find(obj);
    },
    countData: async (obj = {}) => {
        return await bankAccountModel.countDocuments(obj);
    },
    removeData: async (data) => {
        return await bankAccountModel.findByIdAndDelete(data);
    },
    updateMany: async (filter, updateData, options = {}) => {
        return await bankAccountModel.updateMany(filter, updateData, options);
    },
    aggregateList: async (obj, sortByField, sortOrder, pageNo, pageSize) => {
        return await bankAccountModel.aggregate([
            { $match: obj },
            { $sort: { [sortByField]: parseInt(sortOrder) } },
            { $skip: (pageNo - 1) * pageSize },
            { $limit: parseInt(pageSize) }
        ]);
    }
}