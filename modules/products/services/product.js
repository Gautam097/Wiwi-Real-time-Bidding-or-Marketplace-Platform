'use strict';
const productModel = require('../../../models/productModel');

module.exports = {
    findOne: async (data) => {
        return await productModel.findOne(data);
    },
    findOneWithDetails: async (data) => {
        return await productModel.findOne(data)
        .populate({
            path: 'categoryId',
            select: 'name' // Select only the 'price' and 'name' fields
        })
        .populate({
            path: 'buyer',
            select: 'name role profileImage',
        })
        .populate({ 
            path: 'bids',
            select : 'bidAmount currency currencySymbol status createdAt', 
            populate: { 
                path: "bidder",
                select : 'name role orderID bidAmount profileImage'
            } 
        });
    },
    find: async (data) => {
        return await productModel.find(data).populate('categoryId').populate('buyer').populate('bids');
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
        return await productModel.find(obj);
    },
    countData: async (query) => {
        return await productModel.countDocuments(query);
    },
    removeData: async (data) => {
        return await productModel.findByIdAndDelete(data);
    },
    aggregateList: async (obj, sortByField, sortOrder, pageNo, pageSize) => {
        return await productModel.aggregate([
            {
                $lookup: {
                    from: 'categories',
                    localField: 'categoryId',
                    foreignField: '_id',
                    as: 'category'
                }
            },
            { $unwind: { path: "$category", preserveNullAndEmptyArrays: true } },
            { $match: obj },
            {
                $lookup: {
                    from: 'users',
                    localField: 'buyer',
                    foreignField: '_id',
                    as: 'buyer'
                }
            },
            { $unwind: { path: "$buyer", preserveNullAndEmptyArrays: true } },
            {
                $lookup: {
                    from: 'bids',
                    localField: 'bids',
                    foreignField: '_id',
                    as: 'bids'
                }
            },
            { $sort: { [sortByField]: sortOrder } },
            { $skip: (pageNo - 1) * pageSize },
            { $limit: pageSize }
        ]);
    },
};