'use strict';
const productModel = require('../../../models/productModel');
const category = require('../../category/services/category');

module.exports = {
    findOne: async (data) => {
        return await productModel.findOne(data);
    },
    findOneWithDetails: async (data, sortByField, sortOrder, pageNo, pageSize) => {
        return await productModel.findOne(data)
            .populate({
                path: 'categoryId',
                select: 'name' // Select only the 'status' and 'name' fields
            })
            .populate({
                path: 'buyer',
                select: 'name role profileImage',
            })
            .populate({
                path: 'bids',
                select: 'bidAmount currency currencySymbol status createdAt',
                populate: {
                    path: "bidder",
                    select: 'name role bidAmount profileImage'
                },
                options: {
                    sort: { [sortByField]: sortOrder },
                    skip: (pageNo - 1) * pageSize,
                    limit: pageSize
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
            // { $unwind: { path: "$category", preserveNullAndEmptyArrays: true } },

            {
                $lookup: {
                    from: 'users',
                    localField: 'buyer',
                    foreignField: '_id',
                    as: 'buyer'
                }
            },
            // { $unwind: { path: "$buyer", preserveNullAndEmptyArrays: true } },
            {
                $lookup: {
                    from: 'bids',
                    localField: 'bids',
                    foreignField: '_id',
                    as: 'bids'
                }
            },
            { $unwind: { path: "$bids", preserveNullAndEmptyArrays: true } },
            {
                $lookup: {
                    from: 'users',  // Assuming the 'users' collection contains the bidder information
                    localField: 'bids.bidder',
                    foreignField: '_id',
                    as: 'bids.bidder'
                }
            },
            { $unwind: { path: "$bids.bidder", preserveNullAndEmptyArrays: true } },
            { $match: obj },
            { $sort: { [sortByField]: sortOrder } },
            { $skip: (pageNo - 1) * pageSize },
            { $limit: pageSize },
            {
                $project: {
                    _id: 1,
                    description: 1,
                    categoryId: 1,
                    title: 1,
                    price: 1,
                    currency: 1,
                    currencySymbol: 1,
                    quantity: 1,
                    priceEachQuantity: 1,
                    features: 1,
                    images: 1,
                    buyer: {
                        _id: 1,
                        name: 1
                    },
                    category: {
                        _id: 1,
                        name: 1,
                    },
                    bids: {
                        _id: 1,
                        product: 1,
                        status: 1,
                        bidAmount: 1,
                        createdAt: 1,
                        nearByDistance: 1,
                        bidder: {
                            _id: 1,
                            name: 1,
                            profileImage: 1,
                            userAddress: 1,
                        },

                    }
                }
            }
        ]);
    },
    // aggregateList: async (obj, sortByField, sortOrder, pageNo, pageSize) => {
    //     return await productModel.aggregate([
    //         {
    //             $lookup: {
    //                 from: 'categories',
    //                 localField: 'categoryId',
    //                 foreignField: '_id',
    //                 as: 'category'
    //             }
    //         },
    //         { $unwind: { path: "$category", preserveNullAndEmptyArrays: true } },
    //         {
    //             $lookup: {
    //                 from: 'users',
    //                 localField: 'buyer',
    //                 foreignField: '_id',
    //                 as: 'buyer'
    //             }
    //         },
    //         { $unwind: { path: "$buyer", preserveNullAndEmptyArrays: true } },

    //         // Lookup bids
    //         {
    //             $lookup: {
    //                 from: 'bids',
    //                 localField: 'bids',
    //                 foreignField: '_id',
    //                 as: 'bids'
    //             }
    //         },

    //         // Unwind bids to perform individual lookups for the bidder
    //         { $unwind: { path: "$bids", preserveNullAndEmptyArrays: true } },

    //         // Lookup bidder information within each bid
    //         {
    //             $lookup: {
    //                 from: 'users',  // Assuming the 'users' collection contains the bidder information
    //                 localField: 'bids.bidder',
    //                 foreignField: '_id',
    //                 as: 'bids.bidder'
    //             }
    //         },
    //         { $unwind: { path: "$bids.bidder", preserveNullAndEmptyArrays: true } },

    //         // Match the filtered object
    //         { $match: obj },

    //         // Re-group bids to restore them into an array after unwinding
    //         {
    //             $group: {
    //                 _id: "$_id",
    //                 title: { $first: "$title" },
    //                 description: { $first: "$description" },
    //                 categoryId: { $first: "$categoryId" },
    //                 price: { $first: "$price" },
    //                 currency: { $first: "$currency" },
    //                 currencySymbol: { $first: "$currencySymbol" },
    //                 quantity: { $first: "$quantity" },
    //                 priceEachQuantity: { $first: "$priceEachQuantity" },
    //                 images: { $first: "$images" },
    //                 buyer: { $first: "$buyer" },
    //                 bids: { $push: "$bids" }
    //             }
    //         },

    //         // Sort, paginate, and limit results
    //         { $sort: { [sortByField]: sortOrder } },
    //         { $skip: (pageNo - 1) * pageSize },
    //         { $limit: pageSize },

    //         // Project the fields to return
    //         {
    //             $project: {
    //                 _id: 1,
    //                 title: 1,
    //                 description: 1,
    //                 price: 1,
    //                 categoryId: 1,
    //                 currency: 1,
    //                 currencySymbol: 1,
    //                 quantity: 1,
    //                 priceEachQuantity: 1,
    //                 features: 1,
    //                 buyer: {
    //                     _id: 1,
    //                     name: 1
    //                 },
    //                 category: {
    //                     _id: 1,
    //                     name: 1,
    //                 },
    //                 bids: {
    //                     _id: 1,
    //                     product: 1,
    //                     bidder: {
    //                         _id: 1,
    //                         name: 1,
    //                         profileImage: 1,
    //                         userAddress: 1,
    //                     },
    //                     status: 1,
    //                     bidAmount: 1,
    //                     createdAt: 1
    //                 }
    //             }
    //         }
    //     ]);
    // }
};