'use strict';
const transactionModel = require('../../../models/transactionModel');

module.exports = {
    findOne: async (data) => {
        return await transactionModel.findOne(data);
    },
    findOneAndPopulate: async (data) => {
        return await transactionModel.findOne(data).populate('subscriptionPlanId');
    },
    find: async (data) => {
        return await transactionModel.find(data);
    },
    createOne: async (data) => {
        return await transactionModel.create(data);
    },
    updateById: async (id, data) => {
        return await transactionModel.findByIdAndUpdate(id, data, { new: true });
    },
    findAndUpdate: async (find, data) => {
        return await transactionModel.findOneAndUpdate(find, data, { new: true });
    },
    findAndUpdateLatest: async (find, data) => {
        return await transactionModel.findOneAndUpdate(find, data, {
            new: true
        }).sort({ createdAt: -1 });  // Sort by createdAt field in descending order
    },
    getData: async (current_page, row_per_page, obj = {}) => {
        const documentToSkip = row_per_page * (((current_page > 0 && current_page) || 1) - 1);
        return await transactionModel.find(obj)
            .sort({ createdAt: -1 })
            .skip(documentToSkip)
            .limit(row_per_page);
    },
    list: async (obj = {}) => {
        return await transactionModel.find(obj);
    },
    countData: async (obj = {}) => {
        return await transactionModel.countDocuments(obj);
    },
    // aggregateList: async (obj, sortByField, sortOrder, pageNo, pageSize) => {
    //     return await transactionModel.aggregate([
    //         { $match: obj },
    //         {
    //             $lookup: {
    //                 from: 'orders',
    //                 localField: 'orderId',
    //                 foreignField: '_id',
    //                 as: 'order'
    //             }
    //         },
    //         { $unwind: { path: "$order", preserveNullAndEmptyArrays: true } },
    //         {
    //             $lookup: {
    //                 from: 'products',
    //                 localField: 'order.product', // Reference product inside the order
    //                 foreignField: '_id',
    //                 as: 'productDetails'
    //             }
    //         },
    //         { $unwind: { path: "$productDetails", preserveNullAndEmptyArrays: true } }, // Convert productDetails to an object
    //         {
    //             $lookup: {
    //                 from: 'users',
    //                 localField: 'order.seller', // Reference seller inside the order
    //                 foreignField: '_id',
    //                 as: 'sellerDetails'
    //             }
    //         },
    //         { $unwind: { path: "$sellerDetails", preserveNullAndEmptyArrays: true } }, // Convert sellerDetails to an object
    //         { $sort: { [sortByField]: parseInt(sortOrder) } },
    //         { $skip: (pageNo - 1) * pageSize },
    //         { $limit: parseInt(pageSize) },
    //         {
    //             $project: {
    //                 productDetails: 1,
    //                 order: 1,
    //                 sellerDetails: 1
    //             }
    //         }
    //     ]);
    // },
    aggregateList: async (obj, sortByField, sortOrder, pageNo, pageSize) => {
        return await transactionModel.aggregate([
            { $match: obj },
            {
                $lookup: {
                    from: 'orders',
                    localField: 'orderId',
                    foreignField: '_id',
                    as: 'order'
                }
            },
            { $unwind: { path: "$order", preserveNullAndEmptyArrays: true } },
            {
                $lookup: {
                    from: 'products',
                    localField: 'order.product', // Reference product inside the order
                    foreignField: '_id',
                    as: 'order.productDetails'
                }
            },
            {
                $lookup: {
                    from: 'users',
                    localField: 'order.seller', // Reference seller inside the order
                    foreignField: '_id',
                    as: 'order.sellerDetails'
                }
            },
            { $sort: { [sortByField]: parseInt(sortOrder) } },
            { $skip: (pageNo - 1) * pageSize },
            { $limit: parseInt(pageSize) },
        ]);
    }

};