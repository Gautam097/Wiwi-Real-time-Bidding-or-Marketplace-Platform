'use strict'
const contentModel = require('../../../models/contentPageModel');

module.exports = {
    findOne: async (data) => {
        return await contentModel.findOne(data);
    },
    createOne: async (data) => {
        return await contentModel.create(data);
    },
    updateById: async (id, data) => {
        return await contentModel.findByIdAndUpdate(id, data, { new: true });
    },
    findAndUpdate: async (find, data) => {
        return await contentModel.findOneAndUpdate(find, data, { new: true });
    },
    getData: async (current_page, row_per_page, obj = {}) => {
        const documentToSkip = row_per_page * (((current_page > 0 && current_page) || 1) - 1);
        return await contentModel.find(obj)
            .sort({ createdAt: -1 })
            .skip(documentToSkip)
            .limit(row_per_page);
    },
    list: async (obj = {}) => {
        return await contentModel.find(obj);
    },
    countData: async (obj = {}) => {
        return await contentModel.countDocuments(obj);
    },
    aggregateList: async (obj, sortByField, sortOrder, pageNo, pageSize) => {
        return await contentModel.aggregate([
            { $lookup: { from: 'languages', localField: 'languageDetails', foreignField: '_id', as: 'languageDetails'} },
            { $unwind: { path: '$languageDetails', includeArrayIndex: '0', preserveNullAndEmptyArrays:true } },
            { $match: obj },
            { $sort: { [sortByField]: parseInt(sortOrder) } },
            { $skip: (pageNo - 1) * pageSize },
            { $limit: parseInt(pageSize) }
        ]);
    }
}