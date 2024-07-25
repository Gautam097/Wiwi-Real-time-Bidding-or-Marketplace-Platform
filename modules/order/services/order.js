'use strict';
const orderModel = require('../../../models/orderModel');

module.exports = {
    findOne: async (data) => {
        return await orderModel.findOne(data)
            .populate({
                path: 'product',
                populate: {
                    path: 'categoryId',  // Path to the nested field
                    model: 'category'   // Model to use for population
                }
            });
    }, 
    findOneWithDetails: async (data) => {
        return await orderModel.findOne(data)
            .populate({
                path: 'product',
                populate: {
                    path: 'categoryId' 
                }
            })
            .populate('buyer')
            .populate("seller");
    }, 
    find: async (data) => {
        return await orderModel.find(data).populate("buyer").populate("seller").populate("product");
    },
    findWithProducts: async (data) => {
        return await orderModel.find(data).populate("product");
    },
    createOne: async (data) => {
        return await orderModel.create(data);
    },
    updateById: async (id, data) => {
        return await orderModel.findByIdAndUpdate(id, data, { new: true });
    },
    findAndUpdate: async (find, data) => {
        return await orderModel.findOneAndUpdate(find, data, { new: true });
    },
    getData: async (current_page, row_per_page, obj = {}) => {
        const documentToSkip = row_per_page * (((current_page > 0 && current_page) || 1) - 1);
        return await orderModel.find(obj)
            .sort({ createdAt: -1 })
            .skip(documentToSkip)
            .limit(row_per_page);
    },
    list: async (obj = {}) => {
        return await orderModel.find(obj);
    },
    countData: async (obj = {}) => {
        return await orderModel.countDocuments(obj);
    },
    updateMany: async (filter, update) => {
        return await orderModel.updateMany(filter, update);
    },
    removeData: async (data) => {
        return await orderModel.findOneAndDelete(data);
    },
    aggregateList: async (obj, sortByField, sortOrder, pageNo, pageSize) => {
        return await orderModel.aggregate([
            { $match: obj },
            { $sort: { [sortByField]: parseInt(sortOrder) } },
            { $skip: (pageNo - 1) * pageSize },
            { $limit: parseInt(pageSize) },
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
                    from: 'users',
                    localField: 'seller',
                    foreignField: '_id',
                    as: 'seller'
                }
            },
            { $unwind: { path: "$seller", preserveNullAndEmptyArrays: true } },
            {
                $lookup: {
                    from: 'products',
                    localField: 'product',
                    foreignField: '_id',
                    as: 'product'
                }
            },
            { $unwind: { path: "$product", preserveNullAndEmptyArrays: true } },
            {
                $lookup: {
                    from: 'categories', 
                    localField: 'product.categoryId',
                    foreignField: '_id',
                    as: 'product.category'
                }
            },
            { $unwind: { path: "$product.category", preserveNullAndEmptyArrays: true } }
        ]);
    }
};