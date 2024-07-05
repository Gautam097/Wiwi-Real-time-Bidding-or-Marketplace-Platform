'use strict';
const orderModel = require('../../../models/orderModel');

module.exports = {
    findOne: async (data) => {
        return await orderModel.findOne(data);
    },
    find: async (data) => {
        return await orderModel.find(data);
    },
    createOne: async (data) => {
        return await orderModel.create(data);
    },
    updateById: async (id, data) => {
        return await orderModel.findByIdAndUpdate(id, data, { new: true });
    },
    findAndUpdate: async (find, data) => {
        return await orderModel.findOneAndUpdate(find, data, { new: true });
    },
    getData: async (current_page, row_per_page, obj = {}) => {
        const documentToSkip = row_per_page * (((current_page > 0 && current_page) || 1) - 1);
        return await orderModel.find(obj)
            .sort({ createdAt: -1 })
            .skip(documentToSkip)
            .limit(row_per_page);
    },
    list: async (obj = {}) => {
        return await orderModel.find(obj);
    },
    countData: async (obj = {}) => {
        return await orderModel.countDocuments(obj);
    },
    updateMany: async (filter, update) => {
        return await orderModel.updateMany(filter, update);
    },
    removeData: async (data) => {
        return await orderModel.findOneAndDelete(data);
    },
    aggregateList: async (obj, sortByField, sortOrder, pageNo, pageSize) => {
        return await orderModel.aggregate([
            { $match: obj },
            { $sort: { [sortByField]: parseInt(sortOrder) } },
            { $skip: (pageNo - 1) * pageSize },
            { $limit: parseInt(pageSize) }
        ]);
    }
};