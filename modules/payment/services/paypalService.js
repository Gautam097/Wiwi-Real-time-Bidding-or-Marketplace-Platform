const paypal = require('@paypal/checkout-server-sdk');
const { client } = require('../../../config/paypalConfig');

// const createOrder = async (amount, currency) => {
//     const request = new paypal.orders.OrdersCreateRequest();
//     request.requestBody({
//         intent: 'CAPTURE',
//         purchase_units: [{
//             amount: {
//                 currency_code: currency,
//                 value: amount
//             }
//         }]
//     });

//     const order = await client.execute(request);
//     return order.result;
// };

const createOrder = async (amount, currency, description) => {
    const request = new paypal.orders.OrdersCreateRequest();
    request.requestBody({
        intent: 'CAPTURE',
        purchase_units: [{
            amount: {
                currency_code: currency,
                value: amount,
                breakdown: {
                    item_total: {
                        currency_code: currency,
                        value: amount
                    }
                }
            },
            description: description // Add description here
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

const getOrderDetails = async (orderID) => {
    const request = new paypal.orders.OrdersGetRequest(orderID);
    const order = await client.execute(request);
    return order.result;
};

module.exports = { createOrder, capturePayment, getOrderDetails };