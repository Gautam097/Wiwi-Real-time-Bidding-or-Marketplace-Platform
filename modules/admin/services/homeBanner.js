'use strict'
const homeBannerModel = require('../../../models/homeBanner');

module.exports = {
    findOne: async (data) => {
        return await homeBannerModel.findOne(data);
    },
    createOne: async (data) => {
        return await homeBannerModel.create(data);
    },
    updateById: async (id, data) => {
        return await homeBannerModel.findByIdAndUpdate(id, data, { new: true });
    },
    findAndUpdate: async (find, data) => {
        return await homeBannerModel.findOneAndUpdate(find, data, { new: true });
    },
    getData: async (current_page, row_per_page, obj = {}) => {
        const documentToSkip = row_per_page * (((current_page > 0 && current_page) || 1) - 1);
        return await homeBannerModel.find(obj)
            .sort({ createdAt: -1 })
            .skip(documentToSkip)
            .limit(row_per_page);
    },
    list: async (obj = {}) => {
        return await homeBannerModel.find(obj);
    },
    remove: async (id) => {
        return await homeBannerModel.deleteOne({ _id: id });
    },
    countData: async (obj = {}) => {
        return await homeBannerModel.countDocuments(obj);
    },
    aggregateList: async (obj, sortByField, sortOrder, pageNo, pageSize) => {
        return await homeBannerModel.aggregate([
            { $match: obj },
            { $sort: { [sortByField]: parseInt(sortOrder) } },
            { $skip: (pageNo - 1) * pageSize },
            { $limit: parseInt(pageSize) }
        ]);
    }
}