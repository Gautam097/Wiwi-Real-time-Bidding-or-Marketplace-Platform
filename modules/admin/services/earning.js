'use strict'
const adminEarningModel = require('../../../models/adminEarning');

module.exports = {
    findOne: async (data) => {
        return await adminEarningModel.findOne(data);
    },
    createOne: async (data) => {
        return await adminEarningModel.create(data);
    },
    updateById: async (id, data) => {
        return await adminEarningModel.findByIdAndUpdate(id, data, { new: true });
    },
    findAndUpdate: async (find, data) => {
        return await adminEarningModel.findOneAndUpdate(find, data, { new: true });
    },
    getData: async (current_page, row_per_page, obj = {}) => {
        const documentToSkip = row_per_page * (((current_page > 0 && current_page) || 1) - 1);
        return await adminEarningModel.find(obj)
            .sort({ createdAt: -1 })
            .skip(documentToSkip)
            .limit(row_per_page);
    },
    list: async (obj = {}) => {
        return await adminEarningModel.find(obj);
    },
    countData: async (obj = {}) => {
        return await adminEarningModel.countDocuments(obj);
    },
    aggregateList: async (obj, sortByField, sortOrder, pageNo, pageSize) => {
        return await adminEarningModel.aggregate([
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
                    from: 'orders',
                    localField: 'order',
                    foreignField: '_id',
                    as: 'order'
                }
            },
            { $unwind: { path: "$order", preserveNullAndEmptyArrays: true } },
            {
                $lookup: {
                    from: 'products',
                    localField: 'order.product',
                    foreignField: '_id',
                    as: 'order.product'
                }
            },
            { $unwind: { path: "$order.product", preserveNullAndEmptyArrays: true } },
            {
                $lookup: {
                    from: 'categories',
                    localField: 'order.product.categoryId',
                    foreignField: '_id',
                    as: 'order.product.category'
                }
            },
            { $unwind: { path: "$order.product.category", preserveNullAndEmptyArrays: true } },
            { $match: obj },
            { $sort: { [sortByField]: parseInt(sortOrder) } },
            { $skip: (pageNo - 1) * pageSize },
            { $limit: parseInt(pageSize) },
            {
                $project: {
                    _id: 1,
                    order: {
                        _id: 1,
                        orderID: 1,
                        product: {
                            _id: 1,
                            categoryId: 1,
                            buyer: 1,
                            price: 1,
                            quantity: 1,
                            category: {
                                _id: 1,
                                name: 1 // Include only the necessary fields from the category
                            }
                        },
                        // buyer: 1,
                        // seller: 1,
                        amount: 1,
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
                        updatedAt: 1
                    },
                    buyer: {
                        _id: 1,
                        name: 1 // Only include the name field for the buyer
                    },
                    seller: {
                        _id: 1,
                        name: 1 // Only include the name field for the seller
                    },
                    amount: 1,
                    currency: 1,
                    currencySymbol: 1,
                    createdAt: 1
                }
            }
        ]);
    },
    sumOfEarning: async () => {
        return await adminEarningModel.aggregate([
            { $group: { _id: null, totalEarning: { $sum: '$amount' } } }
        ]);
    },
    // monthlyEarning: async () => {
    //     return await adminEarningModel.aggregate([
    //         {
    //             $match: {
    //                 createdAt: {
    //                     $gte: new Date(new Date().getFullYear(), 0, 1),
    //                     $lt: new Date(new Date().getFullYear() + 1, 0, 1)
    //                 }
    //             }
    //         },
    //         {
    //             $group: {
    //                 _id: { year: { $year: "$createdAt" }, month: { $month: "$createdAt" } },
    //                 totalAmount: { $sum: "$amount" }
    //             }
    //         },
    //         {
    //             $sort: { "_id.year": 1, "_id.month": 1 }
    //         },
    //         {
    //             $project: {
    //                 _id: 0,
    //                 year: "$_id.year",
    //                 month: "$_id.month",
    //                 totalAmount: 1
    //             }
    //         }
    //     ])
    // },
    monthlyEarning: async (year) => {
        const startOfYear = new Date(year, 0, 1);
        const endOfYear = new Date(year + 1, 0, 1);

        return await adminEarningModel.aggregate([
            {
                $match: {
                    createdAt: {
                        $gte: startOfYear,
                        $lt: endOfYear
                    }
                }
            },
            {
                $group: {
                    _id: { year: { $year: "$createdAt" }, month: { $month: "$createdAt" } },
                    totalAmount: { $sum: "$amount" }
                }
            },
            {
                $sort: { "_id.year": 1, "_id.month": 1 }
            },
            {
                $project: {
                    _id: 0,
                    year: "$_id.year",
                    month: "$_id.month",
                    totalAmount: 1
                }
            }
        ]);
    },
    // yearlyEarning: async () => {
    //     return await adminEarningModel.aggregate([
    //         {
    //             $group: {
    //                 _id: { year: { $year: "$createdAt" } },
    //                 totalAmount: { $sum: "$amount" }
    //             }
    //         },
    //         {
    //             $sort: { "_id.year": 1 }
    //         },
    //         {
    //             $project: {
    //                 _id: 0,
    //                 year: "$_id.year",
    //                 totalAmount: 1
    //             }
    //         }
    //     ]);
    // },
    yearlyEarning: async (year) => {
        const startOfYear = new Date(year, 0, 1);
        const endOfYear = new Date(year + 1, 0, 1);

        return await adminEarningModel.aggregate([
            {
                $match: {
                    createdAt: {
                        $gte: startOfYear,
                        $lt: endOfYear
                    }
                }
            },
            {
                $group: {
                    _id: { year: { $year: "$createdAt" } },
                    totalAmount: { $sum: "$amount" }
                }
            },
            {
                $sort: { "_id.year": 1 }
            },
            {
                $project: {
                    _id: 0,
                    year: "$_id.year",
                    totalAmount: 1
                }
            }
        ]);
    }

}