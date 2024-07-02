'use strict';
const productModel = require('../../../models/productModel');

module.exports = {
    findOne: async (data) => {
        return await productModel.findOne(data);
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
        return await productModel.find(obj);
    },
    countData: async (obj = {}) => {
        return await productModel.countDocuments(obj);
    },
    removeData : async(data) => {
        return await productModel.findByIdAndDelete(data);
    },
    // aggregateList: async (obj, sortByField, sortOrder, pageNo, pageSize) => {
    //     return await productModel.aggregate([
    //         { $match: obj },
    //         { $sort: { [sortByField]: parseInt(sortOrder) } },
    //         { $skip: (pageNo - 1) * pageSize },
    //         { $limit: parseInt(pageSize) },
    //         {
    //             $lookup: {
    //                 from: 'categories', 
    //                 localField: 'categoryId',
    //                 foreignField: '_id',
    //                 as: 'CategoryDetails'
    //             }
    //         },
    //         { $unwind: { path: "$CategoryDetails", preserveNullAndEmptyArrays: true } },
    //         {
    //             $lookup: {
    //                 from: 'users', 
    //                 localField: 'buyer',
    //                 foreignField: '_id',
    //                 as: 'UserDetails'
    //             }
    //         },
    //         { $unwind: { path: "$UserDetails", preserveNullAndEmptyArrays: true } },
    //         {
    //             $lookup: {
    //                 from: 'bids', 
    //                 localField: 'bids',
    //                 foreignField: '_id',
    //                 as: 'BidDetails'
    //             }
    //         },
    //         {
    //             $addFields: {
    //                 BidDetails: {
    //                     $map: {
    //                         input: "$BidDetails",
    //                         as: "bid",
    //                         in: {
    //                             _id: "$$bid._id",
    //                             bidAmount: "$$bid.bidAmount",  // Replace with actual fields in the bid schema
    //                             product: "$$bid.product",
    //                             bidder: "$$bid.bidder",
    //                             receiver: "$$bid.receiver",
    //                             status : "$$bid.status",
    //                             createdAt: "$$bid.createdAt",
    //                             updatedAt: "$$bid.updatedAt"
    //                         }
    //                     }
    //                 }
    //             }
    //         }
    //     ]);
    // },

    // trial 
    aggregateList: async (obj, sortByField, sortOrder, pageNo, pageSize) => {
        return await productModel.aggregate([
            { $match: obj },
            {
                $lookup: {
                    from: 'categories', 
                    localField: 'categoryId',
                    foreignField: '_id',
                    as: 'CategoryDetails'
                }
            },
            { $unwind: { path: "$CategoryDetails", preserveNullAndEmptyArrays: true } },
            {
                $lookup: {
                    from: 'users', 
                    localField: 'buyer',
                    foreignField: '_id',
                    as: 'UserDetails'
                }
            },
            { $unwind: { path: "$UserDetails", preserveNullAndEmptyArrays: true } },
            {
                $lookup: {
                    from: 'bids',
                    localField: 'bids',
                    foreignField: '_id',
                    as: 'BidsDetails'
                }
            },
            { $unwind: { path: "$BidsDetails", preserveNullAndEmptyArrays: true } },
            { $sort: { [sortByField]: sortOrder } },
            { $skip: (pageNo - 1) * pageSize },
            { $limit: pageSize }
        ]);
    },
    
};