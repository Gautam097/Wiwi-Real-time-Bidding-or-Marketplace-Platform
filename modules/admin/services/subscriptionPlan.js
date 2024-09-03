'use strict'
const subscriptionPlanModel = require('../../../models/subscriptionPlanModel');

module.exports = {
    findOne: async (data) => {
        return await subscriptionPlanModel.findOne(data);
    },
    createOne: async (data) => {
        return await subscriptionPlanModel.create(data);
    },
    updateById: async (id, data) => {
        return await subscriptionPlanModel.findByIdAndUpdate(id, data, { new: true });
    },
    findAndUpdate: async (find, data) => {
        return await subscriptionPlanModel.findOneAndUpdate(find, data, { new: true });
    },
    getData: async (current_page, row_per_page, obj = {}) => {
        const documentToSkip = row_per_page * (((current_page > 0 && current_page) || 1) - 1);
        return await subscriptionPlanModel.find(obj)
            .sort({ createdAt: -1 })
            .skip(documentToSkip)
            .limit(row_per_page);
    },
    list: async (obj = {}) => {
        return await subscriptionPlanModel.find(obj);
    },
    countData: async (obj = {}) => {
        return await subscriptionPlanModel.countDocuments(obj);
    },
    aggregateList: async (obj, sortByField, sortOrder, pageNo, pageSize) => {
        return await subscriptionPlanModel.aggregate([
            { $match: obj },
            { $sort: { [sortByField]: parseInt(sortOrder) } },
            { $skip: (pageNo - 1) * pageSize },
            { $limit: parseInt(pageSize) }
        ]);
    },
    remove: async(id) => {
        return await subscriptionPlanModel.deleteOne({ _id: id });
    }
}