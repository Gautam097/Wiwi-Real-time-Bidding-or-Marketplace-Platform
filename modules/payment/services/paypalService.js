const paypal = require('@paypal/checkout-server-sdk');
const { client } = require('../../../config/paypalConfig');

const createOrder = async (amount, currency) => {
    const request = new paypal.orders.OrdersCreateRequest();
    request.requestBody({
        intent: 'CAPTURE',
        purchase_units: [{
            amount: {
                currency_code: currency,
                value: amount
            }
        }]
    });

    const order = await client.execute(request);
    return order.result;
};

const capturePayment = async (orderId) => {
    const request = new paypal.orders.OrdersCaptureRequest(orderId);
    request.requestBody({});
    const capture = await client.execute(request);
    return capture.result;
};

module.exports = { createOrder, capturePayment };
