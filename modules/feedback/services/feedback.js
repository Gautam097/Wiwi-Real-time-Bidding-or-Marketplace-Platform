const feedbackModel = require('../../../models/feedbackModel');

module.exports = {
    findOne: async (data) => {
        return await feedbackModel.findOne(data);
    },
    createOne: async (data) => {
        return await feedbackModel.create(data);
    },
    updateById: async (id, data) => {
        return await feedbackModel.findByIdAndUpdate(id, data, { new: true });
    },
    findAndUpdate: async (find, data) => {
        return await feedbackModel.findOneAndUpdate(find, data, { new: true });
    },
    getData: async (current_page, row_per_page, obj = {}) => {
        const documentToSkip = row_per_page * (((current_page > 0 && current_page) || 1) - 1);
        return await feedbackModel.find(obj)
            .sort({ dateCreated: -1 })
            .skip(documentToSkip)
            .limit(row_per_page);
    },
    list: async (obj = {}) => {
        return await feedbackModel.find(obj);
    },
    countData: async (obj = {}) => {
        return await feedbackModel.countDocuments(obj);
    },
    aggregateList: async (obj, sortByField, sortOrder, pageNo, pageSize) => {
        return await feedbackModel.aggregate([
            { $match: obj },
            { $sort: { [sortByField]: parseInt(sortOrder) } },
            { $skip: (pageNo - 1) * pageSize },
            { $limit: parseInt(pageSize) },
            {
                $lookup: {
                    from: "users",
                    localField: "userId",
                    foreignField: "_id",
                    as: "userDetails",
                }
            },
            { $unwind: { path: "$userDetails", preserveNullAndEmptyArrays: true } }
        ]);
    }
}