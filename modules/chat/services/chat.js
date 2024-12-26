'use strict';
const chatModel = require('../../../models/chatModel');

module.exports = {
    findOne: async (data) => {
        return await chatModel.findOne(data)
    },
    find: async (data) => {
        return await chatModel.find(data);
    },
    createOne: async (data) => {
        return await chatModel.create(data);
    },
    updateById: async (id, data) => {
        return await chatModel.findByIdAndUpdate(id, data, { new: true });
    },
    findAndUpdate: async (find, data) => {
        return await chatModel.findOneAndUpdate(find, data, { new: true });
    },
    getData: async (current_page, row_per_page, obj = {}) => {
        const documentToSkip = row_per_page * (((current_page > 0 && current_page) || 1) - 1);
        return await chatModel.find(obj)
            .sort({ createdAt: -1 })
            .skip(documentToSkip)
            .limit(row_per_page);
    },
    list: async (obj = {}) => {
        return await chatModel.find(obj);
    },
    countData: async (obj = {}) => {
        return await chatModel.countDocuments(obj);
    },
    updateMany: async (filter, update) => {
        return await chatModel.updateMany(filter, update);
    },
    // aggregateList: async (obj, sortByField, sortOrder, pageNo, pageSize) => {
    //     return await chatModel.aggregate([
    //         { $match: obj },
    //         {
    //             $lookup: {
    //                 from: 'users',
    //                 localField: 'buyerId',
    //                 foreignField: '_id',
    //                 as: 'buyer'
    //             }
    //         },
    //         { $unwind: { path: "$buyer", preserveNullAndEmptyArrays: true } },
    //         {
    //             $lookup: {
    //                 from: 'users',
    //                 localField: 'sellerId',
    //                 foreignField: '_id',
    //                 as: 'seller'
    //             }
    //         },
    //         { $unwind: { path: "$seller", preserveNullAndEmptyArrays: true } },
    //         {
    //             $lookup: {
    //                 from: 'products',
    //                 localField: 'productId',
    //                 foreignField: '_id',
    //                 as: 'product'
    //             }
    //         },
    //         { $unwind: { path: "$product", preserveNullAndEmptyArrays: true } },
    //         {
    //             $lookup: {
    //                 from: 'bids',
    //                 localField: 'product.bids',
    //                 foreignField: '_id',
    //                 as: 'bidsDetails'
    //             }
    //         },
    //         { $sort: { [sortByField]: parseInt(sortOrder) } },
    //         { $skip: (pageNo - 1) * pageSize },
    //         { $limit: parseInt(pageSize) }
    //     ]);
    // }
    aggregateList: async (obj, sortByField, sortOrder, pageNo, pageSize) => {
        return await chatModel.aggregate([
            {
                $lookup: {
                    from: 'users',
                    localField: 'buyerId',
                    foreignField: '_id',
                    as: 'buyer'
                }
            },
            { $unwind: { path: "$buyer", preserveNullAndEmptyArrays: true } },
            {
                $lookup: {
                    from: 'users',
                    localField: 'sellerId',
                    foreignField: '_id',
                    as: 'seller'
                }
            },
            { $unwind: { path: "$seller", preserveNullAndEmptyArrays: true } },
            {
                $lookup: {
                    from: 'products',
                    localField: 'productId',
                    foreignField: '_id',
                    as: 'product'
                }
            },
            { $unwind: { path: "$product", preserveNullAndEmptyArrays: true } },
            {
                $lookup: {
                    from: 'bids',
                    localField: 'product.bids',
                    foreignField: '_id',
                    as: 'bidsDetails'
                }
            },
            // Move the match stage here after lookups
            { $match: obj },
            { $sort: { [sortByField]: parseInt(sortOrder) } },
            { $skip: (pageNo - 1) * pageSize },
            { $limit: parseInt(pageSize) }
        ]);
    }    
};