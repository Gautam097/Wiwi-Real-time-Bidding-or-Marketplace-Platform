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
        return await categoryModel.aggregate([
            { $match: obj },
            { $sort: { [sortByField]: parseInt(sortOrder) } },
            { $skip: (pageNo - 1) * pageSize },
            { $limit: parseInt(pageSize) },
            {
                $lookup: {
                    from: 'categories',
                    localField: 'subCategories',
                    foreignField: '_id',
                    as: 'subCategoryDetails'
                }
            },
            // { $unwind: { path: "$subCategoryDetails", preserveNullAndEmptyArrays: true } }
        ]);
    },
    aggregateListForAdmin: async (obj, sortByField, sortOrder, pageNo, pageSize) => {
        return await categoryModel.aggregate([
            { $match: obj },
            { $sort: { [sortByField]: parseInt(sortOrder) } },
            { $skip: (pageNo - 1) * pageSize },
            { $limit: parseInt(pageSize) }
        ]);
    },
    fetchCategoriesWithPagination: async (query, sortByField, sortOrder, pageNo, pageSize) => {
        try {
            const options = {
                limit: pageSize,
                skip: (pageNo - 1) * pageSize,
                sort: { [sortByField]: sortOrder } // Ensure sortOrder is already parsed as an integer
            };

            // Populate parent category
            const categories = await categoryModel.find(query)
                .populate({
                    path: 'parentId',
                    select: 'name' // Specify fields you want to select from parent category
                })
                .sort(options.sort)
                .skip(options.skip)
                .limit(options.limit)
                .lean(); // Convert Mongoose documents to plain JavaScript objects

            return categories;

        } catch (error) {
            throw error;
        }
    },

};