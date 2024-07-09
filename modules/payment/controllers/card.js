'use strict'
const utils = require('../../../utils/globals');
const service = require('../services/card');
const logger = require('../../../config/logger');

exports.addCard = async (req, res) => {
    try {
        const data = req.body;

        const newCard = service.createOne({
            user : req.buyer._id,
            cardType : data.cardType,
            cardNumber: data.cardNumber,
            expiryDate: data.expiryDate,
            cvv : data.cvv,
            cardHolderName : data.cardHolderName
        });

        return utils.sendSuccessResponse({ message: "CARD_ADDED_SUCCESSFULLY", data: newCard }, res);

    } catch (error) {
        logger.error(req.logAction, "Failed to Add Cad", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Card controller";
        return utils.sendErrorResponse(error, res);
    }
};