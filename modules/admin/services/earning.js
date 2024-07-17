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
            { $match: obj },
            { $sort: { [sortByField]: parseInt(sortOrder) } },
            { $skip: (pageNo - 1) * pageSize },
            { $limit: parseInt(pageSize) }
        ]);
    },
    sumOfEarning: async () => {
        return await adminEarningModel.aggregate([
            { $group: { _id: null, totalEarning: { $sum: '$amount' } } }
        ]);
    },
    monthlyEarning: async () => {
        return await adminEarningModel.aggregate([
            {
                $match: {
                    createdAt: {
                        $gte: new Date(new Date().getFullYear(), 0, 1),
                        $lt: new Date(new Date().getFullYear() + 1, 0, 1)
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
        ])
    }
}