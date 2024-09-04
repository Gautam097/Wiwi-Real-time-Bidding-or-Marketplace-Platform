'use strict'
const sellerSubscriptionModel = require('../../../models/sellerSubscriptionModel');

module.exports = {
    findOne: async (data) => {
        return await sellerSubscriptionModel.findOne(data);
    },
    createOne: async (data) => {
        return await sellerSubscriptionModel.create(data);
    },
    updateById: async (id, data) => {
        return await sellerSubscriptionModel.findByIdAndUpdate(id, data, { new: true });
    },
    findAndUpdate: async (find, data) => {
        return await sellerSubscriptionModel.findOneAndUpdate(find, data, { new: true });
    },
    findAndCreate: async(find, data) => {
        return await sellerSubscriptionModel.findOneAndUpdate(find, data, { new: true, upsert: true });
    },
    getData: async (current_page, row_per_page, obj = {}) => {
        const documentToSkip = row_per_page * (((current_page > 0 && current_page) || 1) - 1);
        return await sellerSubscriptionModel.find(obj)
            .sort({ createdAt: -1 })
            .skip(documentToSkip)
            .limit(row_per_page);
    },
    list: async (obj = {}) => {
        return await sellerSubscriptionModel.find(obj);
    },
    countData: async (obj = {}) => {
        return await sellerSubscriptionModel.countDocuments(obj);
    },
    aggregateList: async (obj, sortByField, sortOrder, pageNo, pageSize) => {
        return await sellerSubscriptionModel.aggregate([
            { $match: obj },
            { $sort: { [sortByField]: parseInt(sortOrder) } },
            { $skip: (pageNo - 1) * pageSize },
            { $limit: parseInt(pageSize) }
        ]);
    },
    remove: async (id) => {
        return await sellerSubscriptionModel.deleteOne({ _id: id });
    }
}