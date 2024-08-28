'use strict'
const stripeTransactionModel = require('../../../models/stripeTransaction');

module.exports = {
    findOne: async (data) => {
        return await stripeTransactionModel.findOne(data);
    },
    createOne: async (data) => {
        return await stripeTransactionModel.create(data);
    },
    updateById: async (id, data) => {
        return await stripeTransactionModel.findByIdAndUpdate(id, data, { new: true });
    },
    findAndUpdate: async (find, data) => {
        return await stripeTransactionModel.findOneAndUpdate(find, data, { new: true });
    },
    getData: async (current_page, row_per_page, obj = {}) => {
        const documentToSkip = row_per_page * (((current_page > 0 && current_page) || 1) - 1);
        return await stripeTransactionModel.find(obj)
            .sort({ dateCreated: -1 })
            .skip(documentToSkip)
            .limit(row_per_page);
    },
    list: async (obj = {}) => {
        return await stripeTransactionModel.find(obj);
    },
    countData: async (obj = {}) => {
        return await stripeTransactionModel.countDocuments(obj);
    },
    aggregateList: async (obj, sortByField, sortOrder, pageNo, pageSize) => {
        return await stripeTransactionModel.aggregate([
            { $match: obj },
            { $sort: { [sortByField]: parseInt(sortOrder) } },
            { $skip: (pageNo - 1) * pageSize },
            { $limit: parseInt(pageSize) }
        ]);
    }
}