'use strict'
const utils = require('../../../utils/globals');
const rateService = require('../services/rate');
const userService = require('../../users/services/user');
const logger = require('../../../config/logger');

exports.createRating = async (req, res) => {
    try {
        let data = req.body;

        // Check if the user has already rated this product
        let ratingExist = await rateService.findOne({
            ratedBy: req.user._id,
            ratedTo: data.ratedTo,
            productId: data.productId,
        });

        if (ratingExist) {
            return utils.sendErrorResponse({ message: __("YOU_HAD_COMPLETED_YOUR_RATING_ALREADY") }, res);
        }

        // Assign the current user's ID as the rater
        data.ratedBy = req.user._id;

        // Create the new rating
        let rateCreated = await rateService.createOne(data);

        if (rateCreated) {
            // Fetch the rated user
            let user = await userService.findOne({ _id: data.ratedTo });

            if (!user) {
                return utils.sendErrorResponse({ message: __("USER_NOT_FOUND!!") }, res);
            }

            // Fetch all ratings for the user
            let ratings = await rateService.find({ ratedTo: data.ratedTo });

            // Calculate the total number of ratings and the sum of all ratings
            let totalRatings = ratings.length;
            let sumOfRatings = ratings.reduce((sum, rating) => sum + rating.rating, 0);

            // Calculate the average rating
            let avgRate = (sumOfRatings / totalRatings).toFixed(1); // Keep one decimal place

            // Update the user's average rating
            let updateUserRate = await userService.findAndUpdate(
                { _id: user._id },
                { $set: { avgRating: avgRate } }
            );

            // console.log("User Rating Updated Successfully ====>>", updateUserRate);
        }

        return utils.sendSuccessResponse({ message: __("RATING_COMPLETED_SUCCESSFULLY"), data: rateCreated }, res);

    } catch (error) {
        logger.error(req.logAction, "Rating Create error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Rating controller";
        return utils.sendErrorResponse(error, res);
    }
};

exports.list = async (req, res) => {
    try {
        let data = req.body;

        let pageSize = data.limit || 10;
        let sortByField = data.orderBy || "createdAt";
        let sortOrder = data.order || -1;
        let pageNo = data.pageNo || 1;

        let obj = {};

        obj.user = req.user._id;

        if (data.fieldName && data.fieldValue) {
            obj[data.fieldName] = { $regex: data.fieldValue || '', $options: 'i' };
        }

        if (data.search) {
            data.search = data.search.trim();
            obj['$or'] = [{
                message: { $regex: data.search || '', $options: 'i' }
            },
            {
                title: { $regex: data.search || '', $options: 'i' }
            },
            {
                type: { $regex: data.search || '', $options: 'i' }
            }];
        }

        if (data.status) {
            obj.status = data.status;
        }

        let count = await rateService.countData(obj);
        let aggregateList = await rateService.aggregateList(obj, sortByField, sortOrder, pageNo, pageSize);

        if (aggregateList.length == 0) {
            return utils.sendSuccessResponse({ message: __("RATING_LIST_EMPTY"), data: [], count: 0 }, res);
        }
        return utils.sendSuccessResponse({ message: __("RATING_LIST_SUCCESS"), data: aggregateList, count: count }, res);
    } catch (error) {
        logger.error(req.logAction, "Rating list error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Rating controller";
        return utils.sendErrorResponse(error, res);
    }
};

exports.updateRating = async (req, res) => {
    try {
        let data = req.body;
        let ratingExist = await rateService.findOne({ _id: req.params._id });

        if (!ratingExist) {
            return utils.sendErrorResponse({ message: __("RATING_DOES_NOT_EXIST") }, res);
        }

        let updateRating = await rateService.findAndUpdate({ _id: ratingExist._id }, { $set: data });

        return utils.sendErrorResponse({ message: __("RATING_UPDATED_SUCCESSFULLY"), data: updateRating }, res);

    }
    catch (error) {
        logger.error(req.logAction, "Rating Update error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Rating controller";
        return utils.sendErrorResponse(error, res);
    }
}

exports.detailRating = async (req, res) => {
    try {
        let ratingExist = await rateService.findOne({ _id: req.params._id });

        if (!ratingExist) {
            return utils.sendErrorResponse({ message: __("RATING_DOES_NOT_EXIST") }, res);
        }

        return utils.sendSuccessResponse({ message: __("RATING_DETAILS_SUCCESSFULLY"), data: ratingExist }, res);
    }
    catch (error) {
        logger.error(req.logAction, "Rating Detail error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Rating controller";
        return utils.sendErrorResponse(error, res);
    }
}

exports.deleteRating = async (req, res) => {
    try {
        let rating = await rateService.findOne({ _id: req.params._id });

        if (!rating) {
            return utils.sendErrorResponse({ message: __("RATING_DOES_NOT_EXIST") }, res);
        }

        let deletedRating = await rateService.remove(rating._id);

        return utils.sendErrorResponse({ message: __("RATING_DELETED_SUCCESSFULLY"), data: deletedRating }, res);
    }
    catch (error) {
        logger.error(req.logAction, "Rating Delete error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Rating controller";
        return utils.sendErrorResponse(error, res);
    }
}