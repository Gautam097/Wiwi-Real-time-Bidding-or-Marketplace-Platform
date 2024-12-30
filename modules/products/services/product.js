'use strict';
const productModel = require('../../../models/productModel');
const utils = require('../../../utils/globals');

module.exports = {
    findOne: async (data) => {
        return await productModel.findOne(data);
    },
    findOneWithDetails1: async (data, sortByField, sortOrder, pageNo, pageSize) => {
        return await productModel.findOne(data)
            .populate({
                path: 'categoryId',
                select: 'name' // Select only the 'status' and 'name' fields
            })
            .populate({
                path: 'buyer',
                select: 'name role profileImage userLocation addressName userAddress avgRating notificationUnreadCount',
            })
            .populate({
                path: 'bids',
                select: 'bidAmount currency currencySymbol status createdAt',
                populate: {
                    path: "bidder",
                    select: 'name role bidAmount profileImage userLocation addressName userAddress avgRating notificationUnreadCount'
                },
                options: {
                    sort: { [sortByField]: sortOrder },
                    skip: (pageNo - 1) * pageSize,
                    limit: pageSize
                }
            });
    },
    findOneWithDetails: async (data) => {
        // First, find the product with the required fields
        const product = await productModel.findOne(data)
            .populate({
                path: 'categoryId',
                select: 'name' // Select only the 'name' field
            })
            .populate({
                path: 'buyer',
                select: 'name role profileImage userLocation addressName userAddress socketId socketStatus  firebaseToken avgRating notificationUnreadCount'// userLocation
            })
            .populate({
                path: 'bids',
                select: 'bidAmount currency currencySymbol status createdAt',
                populate: {
                    path: "bidder",
                    select: 'name role bidAmount profileImage userLocation addressName userAddress socketId socketStatus firebaseToken avgRating notificationUnreadCount' //userLocation
                }
            });

        if (!product) {
            throw new Error('Product not found');
        }

        // Get buyer's location coordinates
        const buyerLocation = product.buyer.userLocation.coordinates;

        // Iterate over bids to calculate distance for each bidder (seller)
        const bidsWithDistance = product.bids.map((bid) => {
            const sellerLocation = bid.bidder.userLocation.coordinates;

            // Calculate distance using Haversine formula (in kilometers)
            const distance = utils.calculateDistance(buyerLocation[1], buyerLocation[0], sellerLocation[1], sellerLocation[0]);

            return {
                ...bid.toObject(),
                distance // Append calculated distance to each bid
            };
        });

        // Return product details with bids and calculated distances
        return {
            ...product.toObject(),
            bids: bidsWithDistance
        };
    },

    // findOneWithDetails: async (data) => {
    //     // First, find the product with the required fields
    //     const product = await productModel.findOne(data)
    //         .populate({
    //             path: 'categoryId',
    //             select: 'name' // Select only the 'name' field
    //         })
    //         .populate({
    //             path: 'buyer',
    //             select: 'name role profileImage socketId socketStatus firebaseToken',
    //             populate: {
    //                 path: 'userAddress',
    //                 match: { setDefaultAddress: true }, // Fetch only the address where setDefaultAddress is true
    //                 select: 'userLocation' // Select only userLocation field
    //             }
    //         })
    //         .populate({
    //             path: 'bids',
    //             select: 'bidAmount currency currencySymbol status createdAt',
    //             populate: {
    //                 path: "bidder",
    //                 select: 'name role profileImage',
    //                 populate: {
    //                     path: 'userAddress',
    //                     match: { setDefaultAddress: true }, // Fetch only the address where setDefaultAddress is true
    //                     select: 'userLocation' // Select only userLocation field
    //                 }
    //             }
    //         });

    //     if (!product) {
    //         throw new Error('Product not found');
    //     }

    //     // Extract the buyer's default location coordinates
    //     const buyerLocation = product.buyer.userAddress[0]?.userLocation?.coordinates;
    //     if (!buyerLocation) {
    //         throw new Error('Buyer default location not found');
    //     }

    //     // Iterate over bids to calculate distance for each bidder (seller)
    //     const bidsWithDistance = product.bids.map((bid) => {
    //         const sellerLocation = bid.bidder.userAddress[0]?.userLocation?.coordinates;

    //         if (!sellerLocation) {
    //             return {
    //                 ...bid.toObject(),
    //                 distance: null // Set distance as null if location not found
    //             };
    //         }

    //         // Calculate distance using Haversine formula (in kilometers)
    //         const distance = utils.calculateDistance(buyerLocation[1], buyerLocation[0], sellerLocation[1], sellerLocation[0]);

    //         return {
    //             ...bid.toObject(),
    //             distance // Append calculated distance to each bid
    //         };
    //     });

    //     // Return product details with bids and calculated distances
    //     return {
    //         ...product.toObject(),
    //         bids: bidsWithDistance
    //     };
    // },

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
    aggregateListOwnProductBuyer: async (obj, sortByField, sortOrder, pageNo, pageSize) => {
        return await productModel.aggregate([
            {
                $lookup: {
                    from: 'categories',
                    localField: 'categoryId',
                    foreignField: '_id',
                    as: 'category'
                }
            },
            { $unwind: { path: '$category', preserveNullAndEmptyArrays: true } },
            {
                $lookup: {
                    from: 'bids',
                    localField: 'bids',
                    foreignField: '_id',
                    as: 'bids'
                }
            },
            {
                $lookup: {
                    from: 'orders',
                    localField: '_id',
                    foreignField: 'product',
                    as: 'order'
                }
            },
            { $unwind: { path: '$order', preserveNullAndEmptyArrays: true } },
            {
                $match: {
                    "order.status": { $nin: ['delivered', 'cancelled'] }
                }
            },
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
                    // price: 1,
                    currency: 1,
                    currencySymbol: 1,
                    quantity: 1,
                    priceEachQuantity: 1,
                    features: 1,
                    productAvailable: 1,
                    images: 1,
                    createdAt: 1,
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
                            createdAt: 1,
                            avgRating: 1,
                            notificationUnreadCount: 1,
                        },

                    },
                    order: 1
                }
            }
        ]);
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
            { $unwind: { path: '$category', preserveNullAndEmptyArrays: true } },
            {
                $lookup: {
                    from: 'users',
                    localField: 'buyer',
                    foreignField: '_id',
                    as: 'buyer'
                }
            },
            { $unwind: { path: '$buyer', preserveNullAndEmptyArrays: true } },
            {
                $lookup: {
                    from: 'bids',
                    localField: 'bids',
                    foreignField: '_id',
                    as: 'bids'
                }
            },
            {
                $lookup: {
                    from: 'orders',
                    localField: '_id',
                    foreignField: 'product',
                    as: 'order'
                }
            },
            { $unwind: { path: '$order', preserveNullAndEmptyArrays: true } },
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
                    // price: 1,
                    currency: 1,
                    currencySymbol: 1,
                    quantity: 1,
                    priceEachQuantity: 1,
                    features: 1,
                    productAvailable: 1,
                    images: 1,
                    buyer: {
                        _id: 1,
                        name: 1,
                        profileImage: 1,
                        userAddress: 1,
                        avgRating: 1,
                        notificationUnreadCount: 1,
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
                            avgRating: 1,
                            notificationUnreadCount: 1,
                        },

                    },
                    order: 1
                }
            }
        ]);
    },
    // aggregateListDistance : async (obj, sortByField, sortOrder, pageNo, pageSize) => {
    //     return await productModel.aggregate([
    //         // 1. geoNear must be the first stage
    //         {
    //             $geoNear: {
    //                 near: obj.near,  // Provide the buyer's location in the `obj` parameter
    //                 distanceField: "nearByDistance",  // Store the distance field
    //                 spherical: true,  // Spherical distance calculations
    //                 distanceMultiplier: 0.001,  // Convert to kilometers
    //                 key: "buyer.userLocation",  // Buyer’s location field
    //             }
    //         },
    //         // 2. Apply matching filter (e.g., categoryId or other conditions)
    //         { $match: obj.matchCondition || {} },

    //         // 3. Perform lookups after geoNear
    //         {
    //             $lookup: {
    //                 from: 'categories',
    //                 localField: 'categoryId',
    //                 foreignField: '_id',
    //                 as: 'category'
    //             }
    //         },
    //         {
    //             $lookup: {
    //                 from: 'users',
    //                 localField: 'buyer',
    //                 foreignField: '_id',
    //                 as: 'buyer'
    //             }
    //         },
    //         { $unwind: { path: '$buyer', preserveNullAndEmptyArrays: true } },
    //         {
    //             $lookup: {
    //                 from: 'bids',
    //                 localField: 'bids',
    //                 foreignField: '_id',
    //                 as: 'bids'
    //             }
    //         },
    //         { $unwind: { path: '$bids', preserveNullAndEmptyArrays: true } },
    //         {
    //             $lookup: {
    //                 from: 'users',
    //                 localField: 'bids.bidder',
    //                 foreignField: '_id',
    //                 as: 'bids.bidder'
    //             }
    //         },
    //         { $unwind: { path: '$bids.bidder', preserveNullAndEmptyArrays: true } },

    //         // Sorting, Pagination, and Final Output
    //         { $sort: { [sortByField]: sortOrder } },
    //         { $skip: (pageNo - 1) * pageSize },
    //         { $limit: pageSize },
    //         {
    //             $project: {
    //                 _id: 1,
    //                 description: 1,
    //                 categoryId: 1,
    //                 title: 1,
    //                 price: 1,
    //                 currency: 1,
    //                 currencySymbol: 1,
    //                 quantity: 1,
    //                 priceEachQuantity: 1,
    //                 features: 1,
    //                 productAvailable: 1,
    //                 images: 1,
    //                 nearByDistance: 1,  // Include calculated distance
    //                 buyer: {
    //                     _id: 1,
    //                     name: 1,
    //                     userLocation: 1
    //                 },
    //                 category: {
    //                     _id: 1,
    //                     name: 1,
    //                 },
    //                 bids: {
    //                     _id: 1,
    //                     product: 1,
    //                     status: 1,
    //                     bidAmount: 1,
    //                     createdAt: 1,
    //                     nearByDistance: 1,  // Optional if you want to calculate distance between bidders later
    //                     bidder: {
    //                         _id: 1,
    //                         name: 1,
    //                         profileImage: 1,
    //                         userLocation: 1  // Include bidder's location
    //                     }
    //                 }
    //             }
    //         }
    //     ]);
    // },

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