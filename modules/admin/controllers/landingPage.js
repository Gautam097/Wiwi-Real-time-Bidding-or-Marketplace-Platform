'use strict'
const utils = require('../../../utils/globals');
const service = require('../services/landingPage');
const logger = require('../../../config/logger');
const { setOrUpdateListId, addUserToMailChimp } = require('../../../lib/mailChimp')

exports.add = async (req, res) => {
    try {
        let data = req.body;
        let alreadyExist = await service.findOne({});

        if (alreadyExist) {
            return utils.sendErrorResponse({ message: __("LANDING_PAGE_ALREADY_EXIST"), data: {} }, res);
        }

        let landingPage = await service.createOne(data);

        return utils.sendSuccessResponse({ message: __("LANDING_PAGE_ADD_SUCCESS"), data: landingPage }, res);
    }
    catch (error) {
        logger.error(req.logAction, "Landing Page add error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Landing Page controller";
        return utils.sendErrorResponse(error, res);
    }
}

exports.update = async (req, res) => {
    try {
        let data = req.body;

        let landingPage = await service.findOne({});

        if (!landingPage) {
            return utils.sendErrorResponse({ message: __("LANDING_PAGE_DOES_NOT_EXIST"), data: {} }, res);
        }

        let updatedResult = await service.findAndUpdate({ _id: landingPage._id }, { $set: data });

        return utils.sendSuccessResponse({ message: __("LANDING_PAGE_UPDATE_SUCCESS"), data: updatedResult }, res);
    }
    catch (error) {
        logger.error(req.logAction, "Landing Page update error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Landing Page controller";
        return utils.sendErrorResponse(error, res);
    }
}

exports.detail = async (req, res) => {
    try {
        // Find the landing page entry
        let page = await service.findOne({});
        if (!page) {
            return utils.sendErrorResponse({ message: __("LANDING_PAGE_NOT_EXIST") }, res);
        }

        // Create an object to store the final response
        let response = {
            languageId: page.languageId,
            languageCode: page.languageCode,
            logo: page.logo,
            appleStoreLink: page.appleStoreLink,
            googlePlayStoreLink: page.googlePlayStoreLink,
        };

        // Filter out sections that are inactive
        const sections = ['sectionFirst', 'sectionSecond', 'sectionThird', 'sectionFourth', 'sectionFifth', 'sectionSixth', 'footer'];

        sections.forEach(section => {
            if (page[section] && page[section].status === 'active') {
                response[section] = page[section];
            }
        });

        // Send the response with both the basic details and active sections
        return utils.sendSuccessResponse({ message: __("LANDING_PAGE_DETAILS_SUCCESS"), data: response }, res);
    }
    catch (error) {
        logger.error(req.logAction, "Landing Page detail error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Landing controller";
        return utils.sendErrorResponse(error, res);
    }
}

exports.remove = async (req, res) => {
    try {
        // Check if the section provided in the request body exists
        const { section } = req.body;

        // Validate if the provided section is allowed to be updated
        const allowedSections = ['sectionFirst', 'sectionSecond', 'sectionThird', 'sectionFourth', 'sectionFifth', 'sectionSixth', 'footer'];
        if (!allowedSections.includes(section)) {
            return utils.sendErrorResponse({ message: __("INVALID_SECTION") }, res);
        }

        // Find the landing page entry
        let page = await service.findOne({});
        if (!page) {
            return utils.sendErrorResponse({ message: __("PAGE_NOT_EXIST") }, res);
        }

        // Check if the section exists and is currently active
        if (page[section] && page[section].status === 'active') {
            // Update the status of the specified section to 'inactive'
            page[section].status = 'inactive';

            // Save the updated page
            let updatedPage = await service.findAndUpdate({ "_id": page._id }, { [section]: page[section] });

            return utils.sendSuccessResponse({ message: __("PAGE_REMOVE_SUCCESS"), data: updatedPage }, res);
        } else {
            return utils.sendErrorResponse({ message: __("SECTION_NOT_ACTIVE_OR_EXIST") }, res);
        }
    } catch (error) {
        logger.error(req.logAction, "Landing Page remove error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Landing Page controller";
        return utils.sendErrorResponse(error, res);
    }
}

exports.getPageByName = async (req, res) => {
    try {
        const { name } = req.params;
        const languageCode = req.headers['accept-language'] || 'en'; // Default to 'en' if header is not provided
        let page = await service.findOne({ "name": name, "languageCode": languageCode });

        if (!page) {
            return utils.sendErrorResponse({ message: __("PAGE_NOT_EXIST") }, res);
        }

        return res.render('page', { title: name.replace(/_/g, ' '), content: page.content, languageCode: languageCode });
        // return utils.sendSuccessResponse({ message:__("PAGE_DETAILS_SUCCESS"), data: page.content }, res);
    }
    catch (error) {
        logger.error(req.logAction, "Landing Page detail error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Landing Page controller";
        return utils.sendErrorResponse(error, res);
    }
}

// For MailChimp Subscribed User controllers here
exports.updateMailChimpListId = async (req, res) => {
    try {
        const query = {};
        const result = await setOrUpdateListId(query);
        if (result) {
            return utils.sendSuccessResponse({ message: __("MAILCHIMP_LIST_ID_UPDATED_SUCCESSFULLY"), data: result }, res);
        } else {

            return utils.sendErrorResponse({ message: __("FAILED_TO_UPDATE_MAILCHIMP_LIST_ID") }, res);
        }
    } catch (error) {
        logger.error(req.logAction, "Landing Page detail error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Landing Page controller";
        return utils.sendErrorResponse(error, res);
    }
};

exports.subscribeUser = async (req, res) => {
    try {
        const { email } = req.body;

        const result = await addUserToMailChimp(email);
        if (result) {
            return utils.sendSuccessResponse({ message: __("USER_SUBSCRIBED_TO_MAILCHIMP_SUCCESSFULLY"), data: result }, res);
        } else {
            return utils.sendErrorResponse({ message: __("FAILED_TO_SUBSCRIBE_USER_TO_MAILCHIMP") }, res);
        }
    } catch (error) {
        logger.error(req.logAction, " error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Landing Page controller";
        // Handle specific error when the user is already subscribed
        if (error.response && error.response.body && error.response.body.title === "Member Exists") {
            return utils.sendErrorResponse({ message: __("YOU_ARE_ALREADY_SUBSCRIBED") }, res);
        }
        return utils.sendErrorResponse(error, res);
    }
};