'use strict'
const userModel = require('../../../models/userModel');

module.exports = {
    findOneMiddle: async (data) => {
        return await userModel.findOne(data)
    },
    findOne: async (data) => {
        return await userModel.findOne(data)
            .populate({
                path: 'currentPlan',
                populate: {
                    path: 'subscriptionPlanId'
                }
            })
            .populate('languageId')
    },
    findOneWithDetails: async (data) => {
        return await userModel.findOne(data).populate("sellerSelectedCategories");
    },
    insertMany: async (data) => {
        return await userModel.insertMany(data);
    },
    findDistinctMobileAndEmail: async (filter) => {
        try {
            const distinctMobileAndEmail = await userModel.distinct('mobileNumber', filter);
            return distinctMobileAndEmail;
        } catch (error) {
            throw new Error(`Error in finding distinct mobile numbers and emails: ${error.message}`);
        }
    },
    getExistingEmails: async (emails) => {
        const existingUsers = await userModel.find({ email: { $in: emails } }, 'email');
        return existingUsers.map(user => user.email);
    },
    find: async (data) => {
        return await userModel.find();
    },
    createOne: async (data) => {
        return await userModel.create(data);
    },
    updateById: async (id, data) => {
        return await userModel.findByIdAndUpdate(id, data, { new: true });
    },
    updateBySocketId: async (socketId, data) => {
        return await userModel.findOneAndUpdate({ socketId }, data, { new: true });
    },
    findAndUpdate: async (find, data) => {
        return await userModel.findOneAndUpdate(find, data, { new: true })
            .populate({
                path: 'currentPlan',
                populate: {
                    path: 'subscriptionPlanId'
                }
            })
            .populate('languageId')
    },
    getData: async (current_page, row_per_page, obj = {}) => {
        const documentToSkip = row_per_page * (((current_page > 0 && current_page) || 1) - 1);
        return await userModel.find(obj)
            .sort({ dateCreated: -1 })
            .skip(documentToSkip)
            .limit(row_per_page);
    },
    list: async (obj = {}) => {
        return await userModel.find(obj)
    },
    countData: async (obj = {}) => {
        return await userModel.countDocuments(obj);
    },
    removeData: async (data) => {
        return await userModel.findByIdAndDelete(data);
    },
    aggregateList: async (obj, sortByField, sortOrder, pageNo, pageSize) => {
        return await userModel.aggregate([
            { $match: obj },
            { $sort: { [sortByField]: parseInt(sortOrder) } },
            { $skip: parseInt((pageNo - 1)) * pageSize },
            { $limit: parseInt(pageSize) },
        ]);
    }
}