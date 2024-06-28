'use strict';
const categoryModel = require('../../../models/categoryModel');

module.exports = {
    findOne: async (data) => {
        return await categoryModel.findOne(data);
    },
    findOneAndPopulate: async (data) => {
        return await categoryModel.findOne(data).populate('parentDetails');
    },
    find: async (data) => {
        return await categoryModel.find(data);
    },
    createOne: async (data) => {
        return await categoryModel.create(data);
    },
    updateById: async (id, data) => {
        return await categoryModel.findByIdAndUpdate(id, data, { new: true });
    },
    findAndUpdate: async (find, data) => {
        return await categoryModel.findOneAndUpdate(find, data, { new: true });
    },
    getData: async (current_page, row_per_page, obj = {}) => {
        const documentToSkip = row_per_page * (((current_page > 0 && current_page) || 1) - 1);
        return await categoryModel.find(obj)
            .sort({ createdAt: -1 })
            .skip(documentToSkip)
            .limit(row_per_page);
    },
    list: async (obj = {}) => {
        return await categoryModel.find(obj).populate('parentDetails');
    },
    countData: async (obj = {}) => {
        return await categoryModel.countDocuments(obj);
    },
    aggregateList: async (obj, sortByField, sortOrder, pageNo, pageSize) => {
        const aggregatePipeline = [
            { $match: obj },
            { $sort: { [sortByField]: parseInt(sortOrder) } },
            { $skip: (pageNo - 1) * pageSize },
            { $limit: parseInt(pageSize) },
            {
                $lookup: {
                    from: 'category', // Ensure this matches the actual collection name
                    localField: 'parentDetails',
                    foreignField: '_id',
                    as: 'parentDetails'
                }
            },
            { $unwind: { path: "$parentDetails", preserveNullAndEmptyArrays: true } }
        ];

        console.log('Aggregation pipeline:', JSON.stringify(aggregatePipeline, null, 2));

        return await categoryModel.aggregate(aggregatePipeline);
    }
};