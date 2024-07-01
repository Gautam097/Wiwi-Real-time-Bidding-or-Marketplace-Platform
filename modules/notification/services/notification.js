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
    countData: async (obj = {}) => {
        return await notification.countDocuments(obj);
    },
    aggregateList: async (obj, sortByField, sortOrder, pageNo, pageSize) => {
        return await notification.aggregate([
            { $match: obj },
            { $sort: { [sortByField]: parseInt(sortOrder) } },
            { $skip: (pageNo - 1) * pageSize },
            { $limit: parseInt(pageSize) }
        ]);
    }
};