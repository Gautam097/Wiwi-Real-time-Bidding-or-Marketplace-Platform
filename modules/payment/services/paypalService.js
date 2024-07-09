const checkoutNodeJssdk = require('@paypal/checkout-server-sdk');
const { setupPaypalClient } = require('../config/paypalConfig');

exports.createOrder = async (amount, currency) => {
    const client = await setupPaypalClient();

    const request = new checkoutNodeJssdk.orders.OrdersCreateRequest();
    request.prefer('return=representation');
    request.requestBody({
        intent: 'CAPTURE',
        purchase_units: [{
            amount: {
                currency_code: currency,
                value: amount
            }
        }]
    });

    const response = await client.execute(request);
    return response.result;
};

exports.capturePayment = async (orderID) => {
    const client = await setupPaypalClient();

    const request = new checkoutNodeJssdk.orders.OrdersCaptureRequest(orderID);
    request.requestBody({});

    const response = await client.execute(request);
    return response.result;
};

exports.chargeCard = async ({ amount, currency, cardId, description }) => {
    const client = await setupPaypalClient();

    const request = new checkoutNodeJssdk.payments.PaymentCreateRequest();
    request.requestBody({
        intent: 'CAPTURE',
        payer: {
            payment_method: 'credit_card',
            funding_instruments: [{
                credit_card: {
                    id: cardId
                }
            }]
        },
        transactions: [{
            amount: {
                total: amount,
                currency
            },
            description
        }]
    });

    const response = await client.execute(request);
    return response.result;
};