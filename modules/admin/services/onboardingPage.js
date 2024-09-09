'use strict'
const onboardingModel = require('../../../models/onboardingPageModel');

module.exports = {
    findOne: async (data) => {
        return await onboardingModel.findOne(data);
    },
    createOne: async (data) => {
        return await onboardingModel.create(data);
    },
    updateById: async (id, data) => {
        return await onboardingModel.findByIdAndUpdate(id, data, { new: true });
    },
    findAndUpdate: async (find, data) => {
        return await onboardingModel.findOneAndUpdate(find, data, { new: true });
    },
    getData: async (current_page, row_per_page, obj = {}) => {
        const documentToSkip = row_per_page * (((current_page > 0 && current_page) || 1) - 1);
        return await onboardingModel.find(obj)
            .sort({ createdAt: -1 })
            .skip(documentToSkip)
            .limit(row_per_page);
    },
    list: async (obj = {}) => {
        return await onboardingModel.find(obj);
    },
    remove: async (id) => {
        return await onboardingModel.deleteOne({ _id: id });
    },
    countData: async (obj = {}) => {
        return await onboardingModel.countDocuments(obj);
    },
    aggregateList: async (obj, sortByField, sortOrder, pageNo, pageSize) => {
        return await onboardingModel.aggregate([
            { $match: obj },
            { $sort: { [sortByField]: parseInt(sortOrder) } },
            { $skip: (pageNo - 1) * pageSize },
            { $limit: parseInt(pageSize) }
        ]);
    }
}