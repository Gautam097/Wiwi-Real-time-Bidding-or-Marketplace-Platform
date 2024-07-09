'use strict'
const helpAndSupport = require('../../../models/helpAndSupport');

module.exports = {
    findOne: async (data) => {
        return await helpAndSupport.findOne(data);
    },
    find: async (data) => {
        return await helpAndSupport.find(data);
    },
    createOne: async (data) => {
        return await helpAndSupport.create(data);
    },
    updateById: async (id, data) => {
        return await helpAndSupport.findByIdAndUpdate(id, data, { new: true });
    },
    findAndUpdate: async (find, data) => {
        return await helpAndSupport.findOneAndUpdate(find, data, { new: true });
    },
    getData: async (current_page, row_per_page, obj = {}) => {
        const documentToSkip = row_per_page * (((current_page > 0 && current_page) || 1) - 1);
        return await helpAndSupport.find(obj)
            .sort({ createdAt: -1 })
            .skip(documentToSkip)
            .limit(row_per_page);
    },
    list: async (obj = {}) => {
        return await helpAndSupport.find(obj);
    },
    countData: async (obj = {}) => {
        return await helpAndSupport.countDocuments(obj);
    },
    removeData: async (data) => {
        return await helpAndSupport.findByIdAndDelete(data);
    },
    aggregateList: async (obj, sortByField, sortOrder, pageNo, pageSize) => {
        return await helpAndSupport.aggregate([
            { $match: obj },
            { $sort: { [sortByField]: parseInt(sortOrder) } },
            { $skip: (pageNo - 1) * pageSize },
            { $limit: parseInt(pageSize) }
        ]);
    }
}