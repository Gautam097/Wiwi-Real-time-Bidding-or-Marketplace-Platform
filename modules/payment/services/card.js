'use strict';
const cardModel = require('../../../models/cardModel');

module.exports = {
    findOne: async (data) => {
        return await cardModel.findOne(data);
    },
    findOneAndPopulate: async (data) => {
        return await cardModel.findOne(data);
    },
    find: async (data) => {
        return await cardModel.find(data);
    },
    createOne: async (data) => {
        return await cardModel.create(data);
    },
    updateById: async (id, data) => {
        return await cardModel.findByIdAndUpdate(id, data, { new: true });
    },
    findAndUpdate: async (find, data) => {
        return await cardModel.findOneAndUpdate(find, data, { new: true });
    },
    getData: async (current_page, row_per_page, obj = {}) => {
        const documentToSkip = row_per_page * (((current_page > 0 && current_page) || 1) - 1);
        return await cardModel.find(obj)
            .sort({ createdAt: -1 })
            .skip(documentToSkip)
            .limit(row_per_page);
    },
    list: async (obj = {}) => {
        return await cardModel.find(obj);
    },
    countData: async (obj = {}) => {
        return await cardModel.countDocuments(obj);
    },
    aggregateList: async (obj, sortByField, sortOrder, pageNo, pageSize) => {
        return await cardModel.aggregate([
            { $match: obj },
            { $sort: { [sortByField]: parseInt(sortOrder) } },
            { $skip: (pageNo - 1) * pageSize },
            { $limit: parseInt(pageSize) }
        ]);
    }

};