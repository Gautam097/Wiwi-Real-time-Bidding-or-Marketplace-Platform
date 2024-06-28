'use strict';
const productModel = require('../../../models/productModel');

module.exports = {
    findOne: async (data) => {
        return await productModel.findOne(data);
    },
    findOneAndPopulate: async (data) => {
        return await productModel.findOne(data).populate('parentDetails');
    },
    find: async (data) => {
        return await productModel.find(data);
    },
    createOne: async (data) => {
        return await productModel.create(data);
    },
    updateById: async (id, data) => {
        return await productModel.findByIdAndUpdate(id, data, { new: true });
    },
    findAndUpdate: async (find, data) => {
        return await productModel.findOneAndUpdate(find, data, { new: true });
    },
    getData: async (current_page, row_per_page, obj = {}) => {
        const documentToSkip = row_per_page * (((current_page > 0 && current_page) || 1) - 1);
        return await productModel.find(obj)
            .sort({ createdAt: -1 })
            .skip(documentToSkip)
            .limit(row_per_page);
    },
    list: async (obj = {}) => {
        return await productModel.find(obj).populate('parentDetails');
    },
    countData: async (obj = {}) => {
        return await productModel.countDocuments(obj);
    },
    removeData : async(data) => {
        return await productModel.findByIdAndDelete(data);
    },
    aggregateList: async (obj, sortByField, sortOrder, pageNo, pageSize) => {
        return await productModel.aggregate([
            { $match: obj },
            {
                $lookup: {
                    from: 'category',
                    localField: 'parentDetails',
                    foreignField: '_id',
                    as: 'parentDetails'
                }
            },
            { $unwind: { path: '$parentDetails', preserveNullAndEmptyArrays: true } },
            { $sort: { [sortByField]: parseInt(sortOrder) } },
            { $skip: (pageNo - 1) * pageSize },
            { $limit: parseInt(pageSize) }
        ]);
    }
};