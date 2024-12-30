'use strict';
const bidModel = require('../../../models/bidModel');

module.exports = {
    findOneWithPopulateThree: async (data) => {
        return await bidModel.findOne(data).populate('product bidder receiver');
    },
    findOne: async (data) => {
        return await bidModel.findOne(data)
            .populate({
                path: 'product',
                populate: {
                    path: 'bids', // populate all bids that is available in product
                    model: 'bid',
                },
                populate: {
                    path: 'categoryId',  // Path to the nested field within 'product'
                    model: 'category'   // Model to use for population
                }
            })
            .populate({ path: 'bidder', select: "name email profileImage status socketId socketStatus  firebaseToken mobileNumber countryCode avgRating notificationUnreadCount" })
            .populate({ path: 'receiver', select: "name email profileImage status socketId socketStatus  firebaseToken mobileNumber countryCode avgRating notificationUnreadCount" });
    },
    find: async (data) => {
        return await bidModel.find(data)
            .populate({
                path: 'product',
                populate: {
                    path: 'categoryId',  // Path to the nested field within 'product'
                    model: 'category'   // Model to use for population
                }
            })
            .populate('bidder')
            .populate('receiver')
            .populate('orderID');
    },
    createOne: async (data) => {
        return await bidModel.create(data);
    },
    updateById: async (id, data) => {
        return await bidModel.findByIdAndUpdate(id, data, { new: true, upsert: true })
            .populate({ path: 'receiver', select: "name email profileImage status socketId socketStatus  firebaseToken mobileNumber countryCode avgRating notificationUnreadCount" })
            .populate('product');
    },
    findAndUpdate: async (find, data) => {
        return await bidModel.findOneAndUpdate(find, data, { new: true })
            .populate({
                path: 'product',
                populate: {
                    path: 'bids', // populate all bids that is available in product
                    model: 'bid',
                    populate: ({
                        path: 'bidder',
                        model: 'user',
                        select: "name email profileImage status socketId socketStatus  firebaseToken mobileNumber countryCode avgRating notificationUnreadCount"
                    })
                }
            }).lean();
    },
    getData: async (current_page, row_per_page, obj = {}) => {
        const documentToSkip = row_per_page * (((current_page > 0 && current_page) || 1) - 1);
        return await bidModel.find(obj)
            .sort({ createdAt: -1 })
            .skip(documentToSkip)
            .limit(row_per_page);
    },
    list: async (obj = {}) => {
        return await bidModel.find(obj);
    },
    countData: async (obj = {}) => {
        return await bidModel.countDocuments(obj);
    },
    updateMany: async (filter, update) => {
        return await bidModel.updateMany(filter, update);
    },
    aggregateList: async (obj, sortByField, sortOrder, pageNo, pageSize) => {
        return await bidModel.aggregate([
            { $match: obj },
            { $sort: { [sortByField]: parseInt(sortOrder) } },
            { $skip: (pageNo - 1) * pageSize },
            { $limit: parseInt(pageSize) }
        ]);
    },
    // aggregateListOwnProductSeller: async (obj, sortByField, sortOrder, pageNo, pageSize) => {
    //     return await bidModel.aggregate([
    //         {
    //             $lookup: {
    //                 from: 'products',
    //                 localField: 'product',
    //                 foreignField: '_id',
    //                 as: 'product'
    //             }
    //         },
    //         { $unwind: { path: '$product', preserveNullAndEmptyArrays: true } },
    //         {
    //             $lookup: {
    //                 from: 'users',
    //                 localField: 'bidder',
    //                 foreignField: '_id',
    //                 as: 'bidder'
    //             }
    //         },
    //         {
    //             $lookup: {
    //                 from: 'users',
    //                 localField: 'receiver',
    //                 foreignField: '_id',
    //                 as: 'receiver'
    //             }
    //         },
    //         {
    //             $lookup: {
    //                 from: 'orders',
    //                 localField: 'order',
    //                 foreignField: '_id',
    //                 as: 'order'
    //             }
    //         },
    //         { $unwind: { path: '$order', preserveNullAndEmptyArrays: true } },
    //         {
    //             $match: {
    //                 "order.status": { $nin: ['delivered', 'cancelled'] }
    //             }
    //         },
    //         { $match: obj },
    //         { $sort: { [sortByField]: sortOrder } },
    //         { $skip: (pageNo - 1) * pageSize },
    //         { $limit: pageSize },
    //         {
    //             $project: {
    //                 product: {
    //                     _id: 1,
    //                     description: 1,
    //                     categoryId: 1,
    //                     title: 1,
    //                     // price: 1,
    //                     currency: 1,
    //                     currencySymbol: 1,
    //                     quantity: 1,
    //                     priceEachQuantity: 1,
    //                     features: 1,
    //                     productAvailable: 1,
    //                     images: 1,
    //                     createdAt: 1,
    //                     category: {
    //                         _id: 1,
    //                         name: 1,
    //                     },
    //                 },
    //                 bidder: {
    //                     _id: 1,
    //                     name: 1,
    //                     email: 1,
    //                     status: 1,
    //                     role: 1,
    //                     firebaseToken: 1,
    //                     avgRating: 1,
    //                     userAddress: 1,
    //                     userLocation: 1,
    //                     addressName: 1,
    //                     createdAt: 1,
    //                 },
    //                 receiver: {
    //                     _id: 1,
    //                     name: 1,
    //                     email: 1,
    //                     status: 1,
    //                     role: 1,
    //                     avgRating: 1,
    //                     firebaseToken: 1,
    //                     userAddress: 1,
    //                     userLocation: 1,
    //                     addressName: 1,
    //                     createdAt: 1,
    //                 },
    //                 order: 1
    //             }
    //         }
    //     ]);
    // }

    aggregateListOwnProductSeller: async (obj, sortByField, sortOrder, pageNo, pageSize) => {
        return await bidModel.aggregate([
            {
                $lookup: {
                    from: 'products',
                    localField: 'product',
                    foreignField: '_id',
                    as: 'product'
                }
            },
            { $unwind: { path: '$product', preserveNullAndEmptyArrays: true } },
            {
                $lookup: {
                    from: 'users',
                    localField: 'bidder',
                    foreignField: '_id',
                    as: 'bidder'
                }
            },
            { $unwind: { path: '$bidder', preserveNullAndEmptyArrays: true } },
            {
                $lookup: {
                    from: 'users',
                    localField: 'receiver',
                    foreignField: '_id',
                    as: 'receiver'
                }
            },
            { $unwind: { path: '$receiver', preserveNullAndEmptyArrays: true } },
            {
                $lookup: {
                    from: 'orders',
                    localField: 'order',
                    foreignField: '_id',
                    as: 'order'
                }
            },
            { $unwind: { path: '$order', preserveNullAndEmptyArrays: true } },
            {
                $match: {
                    "order.status": { $nin: ['delivered', 'cancelled'] }
                }
            },
            {
                $project: {
                    product: {
                        _id: 1,
                        description: 1,
                        categoryId: 1,
                        title: 1,
                        currency: 1,
                        currencySymbol: 1,
                        quantity: 1,
                        priceEachQuantity: 1,
                        features: 1,
                        productAvailable: 1,
                        images: 1,
                        createdAt: 1,
                    },
                    bidder: {
                        _id: 1,
                        name: 1,
                        email: 1,
                        status: 1,
                        role: 1,
                        firebaseToken: 1,
                        avgRating: 1,
                        notificationUnreadCount: 1,
                        userAddress: 1,
                        userLocation: 1,
                        addressName: 1,
                        createdAt: 1,
                    },
                    receiver: {
                        _id: 1,
                        name: 1,
                        email: 1,
                        status: 1,
                        role: 1,
                        avgRating: 1,
                        notificationUnreadCount: 1,
                        firebaseToken: 1,
                        userAddress: 1,
                        userLocation: 1,
                        addressName: 1,
                        createdAt: 1,
                    },
                    order: 1
                }
            },
            // Move the match stage here after all lookups
            { $match: obj },
            { $sort: { [sortByField]: parseInt(sortOrder) } },
            { $skip: (pageNo - 1) * pageSize },
            { $limit: parseInt(pageSize) },
        ]);
    }

};