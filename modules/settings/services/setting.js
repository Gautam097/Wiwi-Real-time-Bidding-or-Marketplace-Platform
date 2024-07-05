'use strict'
const adminModel = require('../../../models/categoryModel');

module.exports = {
    findOne: async (data) => {
        return await adminModel.findOne(data);
    },
    createOne: async (data) => {
        return await adminModel.create(data);
    },
    updateById: async (id, data) => {
        return await adminModel.findByIdAndUpdate(id, data, { "fields": { password: 0, salt: 0, authToken: 0 }, new: true });
    },
    findAndUpdate: async (find, data) => {
        return await adminModel.findOneAndUpdate(find, data, { "fields": { password: 0, salt: 0, authToken: 0 }, new: true });
    },
    getData: async (current_page, row_per_page, obj = {}) => {
        const documentToSkip = row_per_page * (((current_page > 0 && current_page) || 1) - 1);
        return await adminModel.find(obj)
            .sort({ dateCreated: -1 })
            .skip(documentToSkip)
            .limit(row_per_page);
    },
    list: async (obj = {}) => {
        return await adminModel.find(obj).select('-password -salt -authToken');
    },
    countData: async (obj = {}) => {
        return await adminModel.countDocuments(obj);
    },
    aggregateList: async (obj, sortByField, sortOrder, pageNo, pageSize) => {
        return await adminModel.aggregate([
            { $match: obj },
            { $sort: { [sortByField]: parseInt(sortOrder) } },
            { $skip: (pageNo - 1) * pageSize },
            { $limit: parseInt(pageSize) },
            {
                $project:
                {
                    name: 1,
                    email: 1,
                    addedBy: 1,
                    status: 1,
                    dateCreated: 1,
                    dateCreatedUtc: 1,
                    dateModified: 1,
                    dateModifiedUtc: 1
                }
            }
        ]);
    }
}