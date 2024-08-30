'use strict'
const languageModel = require('../../../models/languageModel');

module.exports = {
    findOne: async (data) => {
        return await languageModel.findOne(data);
    },
    createOne: async (data) => {
        return await languageModel.create(data);
    },
    updateById: async (id, data) => {
        return await languageModel.findByIdAndUpdate(id, data, { new: true });
    },
    findAndUpdate: async (find, data) => {
        return await languageModel.findOneAndUpdate(find, data, { new: true });
    },
    getData: async (current_page, row_per_page, obj = {}) => {
        const documentToSkip = row_per_page * (((current_page > 0 && current_page) || 1) - 1);
        return await languageModel.find(obj)
            .sort({ createdAt: -1 })
            .skip(documentToSkip)
            .limit(row_per_page);
    },
    list: async (obj = {}) => {
        return await languageModel.find(obj);
    },
    countData: async (obj = {}) => {
        return await languageModel.countDocuments(obj);
    },
    aggregateList: async (obj, sortByField, sortOrder, pageNo, pageSize) => {
        return await languageModel.aggregate([
            { $match: obj },
            { $sort: { [sortByField]: parseInt(sortOrder) } },
            { $skip: (pageNo - 1) * pageSize },
            { $limit: parseInt(pageSize) }
        ]);
    },
    remove: async(id) => {
        return await languageModel.deleteOne({ _id: id });
    }
}