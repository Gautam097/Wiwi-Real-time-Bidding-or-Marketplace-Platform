'use strict'
const homePageModel = require('../../../models/landingPageModel');

module.exports = {
    findOne: async (data) => {
        return await homePageModel.findOne(data);
    },
    createOne: async (data) => {
        return await homePageModel.create(data);
    },
    updateById: async (id, data) => {
        return await homePageModel.findByIdAndUpdate(id, data, { new: true });
    },
    findAndUpdate: async (find, data) => {
        return await homePageModel.findOneAndUpdate(find, data, { new: true });
    },
    getData: async (current_page, row_per_page, obj = {}) => {
        const documentToSkip = row_per_page * (((current_page > 0 && current_page) || 1) - 1);
        return await homePageModel.find(obj)
            .sort({ createdAt: -1 })
            .skip(documentToSkip)
            .limit(row_per_page);
    },
    list: async (obj = {}) => {
        return await homePageModel.find(obj);
    },
    countData: async (obj = {}) => {
        return await homePageModel.countDocuments(obj);
    },
    aggregateList: async (obj, sortByField, sortOrder, pageNo, pageSize) => {
        return await homePageModel.aggregate([
            { $match: obj },
            { $sort: { [sortByField]: parseInt(sortOrder) } },
            { $skip: (pageNo - 1) * pageSize },
            { $limit: parseInt(pageSize) }
        ]);
    }
}