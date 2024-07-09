'use strict'
const utils = require('../../../utils/globals');
const service = require('../services/card');
const logger = require('../../../config/logger');

exports.addCard = async (req, res) => {
    try {

        const data = req.body;

        // Simulate tokenization of card
        const tokenOrIds = utils.generateUUID();
        console.log("our uuid for add ========>>>>",tokenOrIds)

        const card = service.createOne({
            customerId: req.buyer._id,
            cardHolderName: data.cardHolderName,
            cardNumber: data.cardNumber,
            expiryMonth: data.expiryMonth,
            expiryYear: data.expiryYear,
            cvv: data.cvv,
            cardType: data.cardType,
            tokenOrId: tokenOrIds
        });

        return utils.sendSuccessResponse({ message: "CARD_ADDED_SUCCESSFULLY", data: card }, res);

    } catch (error) {
        logger.error("Error adding card", error);
        return utils.sendErrorResponse({ message: error.message, error: error.message }, res);
    }
};