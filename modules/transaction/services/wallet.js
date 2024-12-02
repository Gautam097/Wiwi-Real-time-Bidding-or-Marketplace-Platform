'use strict';
const wallet = require('../../../models/walletTransactionModel');

module.exports = {
    findOne: async (data) => {
        return await wallet.findOne(data);
    },
    findOneAndPopulate: async (data) => {
        return await wallet.findOne(data);
    },
    find: async (data) => {
        return await wallet.find(data);
    },
    createOne: async (data) => {
        return await wallet.create(data);
    },
    findAndUpdate: async (find, data) => {
        return await wallet.findOneAndUpdate(find, data, { new: true });
    },
    getData: async (current_page, row_per_page, obj = {}) => {
        const documentToSkip = row_per_page * (((current_page > 0 && current_page) || 1) - 1);
        return await wallet.find(obj)
            .sort({ createdAt: -1 })
            .skip(documentToSkip)
            .limit(row_per_page);
    },
    list: async (obj = {}) => {
        return await wallet.find(obj);
    },
    countData: async (obj = {}) => {
        return await wallet.countDocuments(obj);
    },
    aggregateList: async (obj, sortByField, sortOrder, pageNo, pageSize) => {
        return await wallet.aggregate([
            { $match: obj },
            {
                $lookup: {
                    from: 'users',
                    localField: 'user',
                    foreignField: '_id',
                    as: 'user'
                }
            },
            { $unwind: { path: "$user", preserveNullAndEmptyArrays: true } },
            {
                $lookup: {
                    from: 'orders',
                    localField: 'order',
                    foreignField: '_id',
                    as: 'order'
                }
            },
            { $unwind: { path: "$order", preserveNullAndEmptyArrays: true } },
            { $sort: { [sortByField]: parseInt(sortOrder) } },
            { $skip: (pageNo - 1) * pageSize },
            { $limit: parseInt(pageSize) }
        ]);
    },
    // sumOfEarning: async () => {
    //     return await wallet.aggregate([
    //         { $group: { _id: null, totalEarning: { $sum: '$amount' } } }
    //     ]);
    // },
    // monthlyEarning: async (year) => {
    //     const startOfYear = new Date(year, 0, 1);
    //     const endOfYear = new Date(year + 1, 0, 1);

    //     return await wallet.aggregate([
    //         {
    //             $match: {
    //                 createdAt: {
    //                     $gte: startOfYear,
    //                     $lt: endOfYear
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
    //     ]);
    // },
    // yearlyEarning: async (year) => {
    //     const startOfYear = new Date(year, 0, 1);
    //     const endOfYear = new Date(year + 1, 0, 1);

    //     return await wallet.aggregate([
    //         {
    //             $match: {
    //                 createdAt: {
    //                     $gte: startOfYear,
    //                     $lt: endOfYear
    //                 }
    //             }
    //         },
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
    // todayEarning: async () => {
    //     const startOfToday = new Date();
    //     startOfToday.setHours(0, 0, 0, 0);

    //     const endOfToday = new Date();
    //     endOfToday.setHours(23, 59, 59, 999);

    //     return await wallet.aggregate([
    //         {
    //             $match: {
    //                 createdAt: {
    //                     $gte: startOfToday,
    //                     $lt: endOfToday
    //                 }
    //             }
    //         },
    //         {
    //             $group: {
    //                 _id: null,
    //                 totalEarning: { $sum: "$amount" }
    //             }
    //         },
    //         {
    //             $project: {
    //                 _id: 0,
    //                 totalEarning: 1
    //             }
    //         }
    //     ]);
    // },
    // weeklyEarning: async () => {
    //     const now = new Date();
    //     const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay()));
    //     startOfWeek.setHours(0, 0, 0, 0);

    //     const endOfWeek = new Date(startOfWeek);
    //     endOfWeek.setDate(endOfWeek.getDate() + 6);
    //     endOfWeek.setHours(23, 59, 59, 999);

    //     return await wallet.aggregate([
    //         {
    //             $match: {
    //                 createdAt: {
    //                     $gte: startOfWeek,
    //                     $lt: endOfWeek
    //                 }
    //             }
    //         },
    //         {
    //             $group: {
    //                 _id: null,
    //                 totalEarning: { $sum: "$amount" }
    //             }
    //         },
    //         {
    //             $project: {
    //                 _id: 0,
    //                 totalEarning: 1
    //             }
    //         }
    //     ]);
    // }

    // here I am passing filter only type that is Earning
    // sumOfEarning: async (type) => {
    //     return await walletTransaction.aggregate([
    //         {
    //             $match: {
    //                 type: type  // Filter for only 'EARNING' type transactions
    //             }
    //         },
    //         {
    //             $group: { _id: null, totalEarning: { $sum: '$amount' } }
    //         }
    //     ]);
    // },
    // todayEarning: async (type) => {
    //     const startOfToday = new Date();
    //     startOfToday.setHours(0, 0, 0, 0);  // Set to the start of today (00:00:00)

    //     const endOfToday = new Date();
    //     endOfToday.setHours(23, 59, 59, 999);  // Set to the end of today (23:59:59)

    //     return await walletTransaction.aggregate([
    //         {
    //             $match: {
    //                 type: type,  // Filter for 'EARNING' type
    //                 createdAt: {
    //                     $gte: startOfToday,
    //                     $lt: endOfToday
    //                 }
    //             }
    //         },
    //         {
    //             $group: {
    //                 _id: null,
    //                 totalEarning: { $sum: "$amount" }
    //             }
    //         },
    //         {
    //             $project: {
    //                 _id: 0,
    //                 totalEarning: 1
    //             }
    //         }
    //     ]);
    // },
    // weeklyEarning: async (type) => {
    //     const now = new Date();
    //     const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay()));  // Start of the week (Sunday)
    //     startOfWeek.setHours(0, 0, 0, 0);  // Set to the start of the day (00:00:00)

    //     const endOfWeek = new Date(startOfWeek);
    //     endOfWeek.setDate(endOfWeek.getDate() + 6);  // End of the week (Saturday)
    //     endOfWeek.setHours(23, 59, 59, 999);  // Set to the end of the day (23:59:59)

    //     return await walletTransaction.aggregate([
    //         {
    //             $match: {
    //                 type: type,  // Filter for 'EARNING' type
    //                 createdAt: {
    //                     $gte: startOfWeek,
    //                     $lt: endOfWeek
    //                 }
    //             }
    //         },
    //         {
    //             $group: {
    //                 _id: null,
    //                 totalEarning: { $sum: "$amount" }
    //             }
    //         },
    //         {
    //             $project: {
    //                 _id: 0,
    //                 totalEarning: 1
    //             }
    //         }
    //     ]);
    // },
    // monthlyEarning: async (year, type) => {
    //     const startOfYear = new Date(year, 0, 1);
    //     const endOfYear = new Date(year + 1, 0, 1);

    //     return await walletTransaction.aggregate([
    //         {
    //             $match: {
    //                 type: type,  // Filter for 'EARNING' type
    //                 createdAt: {
    //                     $gte: startOfYear,
    //                     $lt: endOfYear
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
    //     ]);
    // },
    // yearlyEarning: async (year, type) => {
    //     const startOfYear = new Date(year, 0, 1);
    //     const endOfYear = new Date(year + 1, 0, 1);

    //     return await walletTransaction.aggregate([
    //         {
    //             $match: {
    //                 type: type,  // Filter for 'EARNING' type
    //                 createdAt: {
    //                     $gte: startOfYear,
    //                     $lt: endOfYear
    //                 }
    //             }
    //         },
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
    // }

    // Here I am passing filter type Earning and userId 

    sumOfEarning: async (userId, type) => {
        return await wallet.aggregate([
            {
                $match: {
                    userId: userId,  // Match the seller's userId
                    type: type  // Filter for 'EARNING' type
                }
            },
            {
                $group: { _id: null, totalEarning: { $sum: '$amount' } }
            }
        ]);
    },
    todayEarning: async (userId, type) => {
        const startOfToday = new Date();
        startOfToday.setHours(0, 0, 0, 0);  // Set to the start of today (00:00:00)

        const endOfToday = new Date();
        endOfToday.setHours(23, 59, 59, 999);  // Set to the end of today (23:59:59)

        return await wallet.aggregate([
            {
                $match: {
                    userId: userId,  // Match the seller's userId
                    type: type,  // Filter for 'EARNING' type
                    createdAt: {
                        $gte: startOfToday,
                        $lt: endOfToday
                    }
                }
            },
            {
                $group: {
                    _id: null,
                    totalEarning: { $sum: "$amount" }
                }
            },
            {
                $project: {
                    _id: 0,
                    totalEarning: 1
                }
            }
        ]);
    },
    weeklyEarning: async (userId, type) => {
        const now = new Date();
        const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay()));  // Start of the week (Sunday)
        startOfWeek.setHours(0, 0, 0, 0);  // Set to the start of the day (00:00:00)

        const endOfWeek = new Date(startOfWeek);
        endOfWeek.setDate(endOfWeek.getDate() + 6);  // End of the week (Saturday)
        endOfWeek.setHours(23, 59, 59, 999);  // Set to the end of the day (23:59:59)

        return await wallet.aggregate([
            {
                $match: {
                    userId: userId,  // Match the seller's userId
                    type: type,  // Filter for 'EARNING' type
                    createdAt: {
                        $gte: startOfWeek,
                        $lt: endOfWeek
                    }
                }
            },
            {
                $group: {
                    _id: null,
                    totalEarning: { $sum: "$amount" }
                }
            },
            {
                $project: {
                    _id: 0,
                    totalEarning: 1
                }
            }
        ]);
    },
    monthlyEarning: async (year, userId, type) => {
        const startOfYear = new Date(year, 0, 1);
        const endOfYear = new Date(year + 1, 0, 1);

        return await wallet.aggregate([
            {
                $match: {
                    userId: userId,  // Match the seller's userId
                    type: type,  // Filter for 'EARNING' type
                    createdAt: {
                        $gte: startOfYear,
                        $lt: endOfYear
                    }
                }
            },
            {
                $group: {
                    _id: { year: { $year: "$createdAt" }, month: { $month: "$createdAt" } },
                    totalEarning: { $sum: "$amount" }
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
                    totalEarning: 1
                }
            }
        ]);
    },
    yearlyEarning: async (year, userId, type) => {
        const startOfYear = new Date(year, 0, 1);
        const endOfYear = new Date(year + 1, 0, 1);

        return await wallet.aggregate([
            {
                $match: {
                    userId: userId,  // Match the seller's userId
                    type: type,  // Filter for 'EARNING' type
                    createdAt: {
                        $gte: startOfYear,
                        $lt: endOfYear
                    }
                }
            },
            {
                $group: {
                    _id: { year: { $year: "$createdAt" } },
                    totalEarning: { $sum: "$amount" }
                }
            },
            {
                $sort: { "_id.year": 1 }
            },
            {
                $project: {
                    _id: 0,
                    year: "$_id.year",
                    totalEarning: 1
                }
            }
        ]);
    },
    receivedMoney: async (userId) => {
        const receivedMoneyData = await wallet.aggregate([
            {
                $match: {
                    userId: userId,
                    type: "WITHDRAWAL",
                    status: "COMPLETED"
                }
            },
            {
                $group: {
                    _id: null,
                    totalReceived: { $sum: "$amount" }
                }
            },
            {
                $project: {
                    _id: 0,
                    totalReceived: 1
                }
            }
        ]);

        return receivedMoneyData?.[0]?.totalReceived || 0; // Return 0 if no data found
    },
    holdMoney: async (userId) => {
        const holdMoneyData = await wallet.aggregate([
            {
                $match: {
                    userId: userId,
                    type: "WITHDRAWAL",
                    status: "PENDING"
                }
            },
            {
                $group: {
                    _id: null,
                    totalHold: { $sum: "$amount" }
                }
            },
            {
                $project: {
                    _id: 0,
                    totalHold: 1
                }
            }
        ]);

        return holdMoneyData?.[0]?.totalHold || 0; // Return 0 if no data found
    },

};