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
                    path: 'categoryId', // Path to the nested field
                    model: 'category'   // Model to use for population
                }
            })
            .populate({
                path: 'buyer',
                select: 'name role profileImage userAddress addressName firebaseToken userLocation socketId socketConnectedAt socketStatus avgRating notificationUnreadCount'
            })
            .populate({
                path: 'seller',
                select: 'name role profileImage userAddress addressName firebaseToken userLocation socketId socketConnectedAt socketStatus avgRating notificationUnreadCount'
            })
        // .populate({
        //     path: 'paymentMethod',
        //     select: 'type logo name lastd4'
        // })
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
    aggregateListsellerOwnProductHistory: async (obj, sortByField, sortOrder, pageNo, pageSize) => {
        return await orderModel.aggregate([
            {
                $lookup: {
                    from: 'products', // Join with the products collection
                    localField: 'product',
                    foreignField: '_id',
                    as: 'product'
                }
            },
            { $unwind: { path: "$product", preserveNullAndEmptyArrays: true } },
            { $match: obj },
            { $sort: { [sortByField]: parseInt(sortOrder) } },
            { $skip: (pageNo - 1) * pageSize },
            { $limit: parseInt(pageSize) }
        ]);
    },
    aggregateList: async (obj, sortByField, sortOrder, pageNo, pageSize) => {
        return await orderModel.aggregate([
            {
                $lookup: {
                    from: 'users',
                    localField: 'buyer',
                    foreignField: '_id',
                    as: 'buyer'
                }
            },
            // { $unwind: "$buyer" },
            // { $unwind: { path: "$buyer", preserveNullAndEmptyArrays: true } },
            {
                $lookup: {
                    from: 'users',
                    localField: 'seller',
                    foreignField: '_id',
                    as: 'seller'
                }
            },
            {
                $lookup: {
                    from: 'products',
                    localField: 'product',
                    foreignField: '_id',
                    as: 'productDetails'
                }
            },
            {
                $lookup: {
                    from: 'categories',
                    localField: 'productDetails.categoryId',
                    foreignField: '_id',
                    as: 'productCategory'
                }
            },
            {
                $project: {
                    orderID: 1,
                    amount: 1,
                    quantity: 1,
                    currency: 1,
                    currencySymbol: 1,
                    buyerAddress: 1,
                    status: 1,
                    confirmedAt: 1,
                    packedAt: 1,
                    shippedAt: 1,
                    deliveredAt: 1,
                    expectedDeliveryDate: 1,
                    placedAt: 1,
                    createdAt: 1,
                    updatedAt: 1,
                    productDetails: {
                        _id: 1,
                        // price: 1,
                        quantity: 1,
                        description: 1,
                        details: 1,
                        priceEachQuantity: 1,
                    },
                    buyer: {
                        name: 1,
                        email: 1,
                        mobileNumber: 1,
                        profileImage: 1,
                        avgRating: 1,
                        walletBalance: 1,
                        userAddress: 1,
                        notificationUnreadCount: 1,
                    },
                    seller: {
                        name: 1,
                        email: 1,
                        mobileNumber: 1,
                        avgRating: 1,
                        profileImage: 1,
                        walletBalance: 1,
                        notificationUnreadCount: 1,
                    },
                    productCategory: {
                        name: 1,
                        categoryImage: 1,
                    }
                }
            },
            { $match: obj },
            { $sort: { [sortByField]: parseInt(sortOrder) } },
            { $skip: (pageNo - 1) * pageSize },
            { $limit: parseInt(pageSize) },
        ]);
    }
};