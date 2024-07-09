'use strict'
const contactModel = require('../../../models/contactModel');

module.exports = {
    findOne: async (data) => {
        return await contactModel.findOne(data);
    },
    createOne: async (data) => {
        return await contactModel.create(data);
    },
    updateById: async (id, data) => {
        return await contactModel.findByIdAndUpdate(id, data, { new: true });
    },
    findAndUpdate: async (find, data) => {
        return await contactModel.findOneAndUpdate(find, data, { new: true });
    },
    getData: async (current_page, row_per_page, obj = {}) => {
        const documentToSkip = row_per_page * (((current_page > 0 && current_page) || 1) - 1);
        return await contactModel.find(obj)
            .sort({ dateCreated: -1 })
            .skip(documentToSkip)
            .limit(row_per_page);
    },
    list: async (obj = {}) => {
        return await contactModel.find(obj);
    },
    countData: async (obj = {}) => {
        return await contactModel.countDocuments(obj);
    },
    aggregateList: async (obj, sortByField, sortOrder, pageNo, pageSize) => {
        return await contactModel.aggregate([
            { $match: obj },
            { $sort: { [sortByField]: parseInt(sortOrder) } },
            { $skip: (pageNo - 1) * pageSize },
            { $limit: parseInt(pageSize) },
            {
                $lookup: {
                    from: "users",
                    localField : "userId",
                    foreignField : "_id",
                    as : "userDetails",
                }
            },
            {$unwind: {path: "$userDetails", preserveNullAndEmptyArrays : true}}
        ]);
    }
}