'use strict'
const faqModel = require('../../../models/faqsModel');

module.exports = {
    findOne: async (data) => {
        return await faqModel.findOne(data);
    },
    createOne: async (data) => {
        return await faqModel.create(data);
    },
    updateById: async (id, data) => {
        return await faqModel.findByIdAndUpdate(id, data, { new: true });
    },
    findAndUpdate: async (find, data) => {
        return await faqModel.findOneAndUpdate(find, data, { new: true });
    },
    getData: async (current_page, row_per_page, obj = {}) => {
        const documentToSkip = row_per_page * (((current_page > 0 && current_page) || 1) - 1);
        return await faqModel.find(obj)
            .sort({ createdAt: -1 })
            .skip(documentToSkip)
            .limit(row_per_page);
    },
    list: async (obj = {}) => {
        return await faqModel.find(obj);
    },
    countData: async (obj = {}) => {
        return await faqModel.countDocuments(obj);
    },
    aggregateList: async (obj, sortByField, sortOrder, pageNo, pageSize) => {
        return await faqModel.aggregate([
            { $lookup: { from: 'languages', localField: 'languageDetails', foreignField: '_id', as: 'languageDetails'} },
            { $unwind: { path: '$languageDetails', includeArrayIndex: '0', preserveNullAndEmptyArrays:true } },
            { $match: obj },
            { $sort: { [sortByField]: parseInt(sortOrder) } },
            { $skip: (pageNo - 1) * pageSize },
            { $limit: parseInt(pageSize) }
        ]);
    }
}