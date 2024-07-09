'use strict'
const settingsModel = require('../../../models/settingModel');

module.exports = {
    findOne: async (data) => {
        return await settingsModel.findOne(data);
    },
    createOne: async (data) => {
        return await settingsModel.create(data);
    },
    updateById: async (id, data) => {
        return await settingsModel.findByIdAndUpdate(id, data, { "fields": { password: 0, salt: 0, authToken: 0 }, new: true });
    },
    findAndUpdate: async (find, data) => {
        return await settingsModel.findOneAndUpdate(find, data, { "fields": { password: 0, salt: 0, authToken: 0 }, new: true });
    },
    getData: async (current_page, row_per_page, obj = {}) => {
        const documentToSkip = row_per_page * (((current_page > 0 && current_page) || 1) - 1);
        return await settingsModel.find(obj)
            .sort({ dateCreated: -1 })
            .skip(documentToSkip)
            .limit(row_per_page);
    },
    list: async (obj = {}) => {
        return await settingsModel.find(obj).select('-password -salt -authToken');
    },
    countData: async (obj = {}) => {
        return await settingsModel.countDocuments(obj);
    },
    aggregateList: async (obj, sortByField, sortOrder, pageNo, pageSize) => {
        return await settingsModel.aggregate([
            { $match: obj },
            { $sort: { [sortByField]: parseInt(sortOrder) } },
            { $skip: (pageNo - 1) * pageSize },
            { $limit: parseInt(pageSize) },
            { $project: 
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