const checkoutNodeJssdk = require('@paypal/checkout-server-sdk');

let clientId = "Adxc_rmKR4GieSwfkIFDjYhzjHaarGLeoEyOoxQBLQQ4YdHGXCBztAwFhEH3XzcvKoHESMXNVSTCedFN";
let clientSecret = "EAq10O3KAk3pK7yBZezM9JrXdvwlQDHDZPqsEs5l0rHKDMy_l0zCpqHEFKVSvPOhsgZEbt93rgB_t9Em";

let environment = new checkoutNodeJssdk.core.SandboxEnvironment(clientId, clientSecret);
let client = new checkoutNodeJssdk.core.PayPalHttpClient(environment);

module.exports = { client };         
// const paypal = require('paypal-rest-sdk');

// // const { PAYPAL_MODE, PAYPAL_CLIENT_KEY, PAYPAL_SECRET_KEY } = process.env;


// // Configure PayPal with your credentials
// paypal.configure({
//   'mode': 'sandbox', //sandbox or live
//   'client_id': 'AdorX0jvcem3_XGBCgtzIffhoOWO1cQgBFZ-N-Ot0uv9_J3oQD6pIj-4jgW9-FrNLaTfwvudc9enOvpJ',
//   'client_secret': 'EJJ3X8eiqPPWl1C5F0ExXX5-qg5wJmhcXKZR1bsvOB52GTyvdhYpW49SPPp8sXMB6xBI7_zKhWPqN5p2'
// });

// module.exports = paypal;
