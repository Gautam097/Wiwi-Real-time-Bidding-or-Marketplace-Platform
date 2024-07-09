const checkoutNodeJssdk = require('@paypal/checkout-server-sdk');
const config = require('./config')

let clientId = config.clientId
let clientSecret = config.clientSecret;  // let see in some minutes 

let environment = new checkoutNodeJssdk.core.SandboxEnvironment(clientId, clientSecret);
let client = new checkoutNodeJssdk.core.PayPalHttpClient(environment);

module.exports = { client };
