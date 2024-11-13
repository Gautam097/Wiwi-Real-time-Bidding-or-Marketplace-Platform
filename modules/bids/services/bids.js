'use strict';
const bidModel = require('../../../models/bidModel');

module.exports = {
    findOneWithPopulateThree: async (data) => {
        return await bidModel.findOne(data).populate('product bidder receiver');
    },
    findOne: async (data) => {
        return await bidModel.findOne(data)
            .populate({ path: 'product' })
            .populate({ path: 'bidder', select: "name email profileImage status socketId socketStatus  firebaseToken mobileNumber countryCode userAddress" })
            .populate({ path: 'receiver', select: "name email profileImage status socketId socketStatus  firebaseToken mobileNumber countryCode userAddress" });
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
            .populate({ path: 'receiver', select: "name email profileImage status socketId socketStatus  firebaseToken mobileNumber countryCode userAddress" });
    },
    findAndUpdate: async (find, data) => {
        return await bidModel.findOneAndUpdate(find, data, { new: true });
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
    }
};